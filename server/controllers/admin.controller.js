const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User.model');
const Submission = require('../models/Submission.model');
const Checkpoint = require('../models/Checkpoint.model');
const AuditLog = require('../models/AuditLog.model');
const { parseStudentCSV } = require('../utils/csvParser');
const { calculateStudentScore } = require('../utils/scoring');
const { createAuditLog } = require('../utils/auditLogger');

/**
 * @desc    Import students from CSV
 * @route   POST /api/admin/students/import
 * @access  Admin
 */
const importStudents = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'CSV file is required.',
      });
    }

    // Get existing roll numbers
    const existingUsers = await User.find({}, 'rollNo');
    const existingRollNos = existingUsers.map((u) => u.rollNo);

    // Parse CSV
    const csvData = req.file.buffer.toString('utf-8');
    const { valid, invalid, duplicates } = parseStudentCSV(csvData, existingRollNos);

    if (valid.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid student records found in CSV.',
        data: { invalid, duplicates },
      });
    }

    // Hash default passwords (roll number) and prepare user documents
    const salt = await bcrypt.genSalt(12);
    const studentDocs = await Promise.all(
      valid.map(async (student) => ({
        name: student.name,
        rollNo: student.rollNo,
        department: student.department,
        role: 'student',
        passwordHash: await bcrypt.hash(student.rollNo, salt),
        isFirstLogin: true,
        isActive: true,
        batch: 2028,
        importedAt: new Date(),
        importedBy: req.user._id,
      }))
    );

    // Bulk insert
    const insertedStudents = await User.insertMany(studentDocs, { ordered: false });

    // Create audit log
    await createAuditLog({
      action: 'STUDENT_IMPORT',
      performedBy: req.user,
      details: {
        metadata: {
          totalInCSV: valid.length + invalid.length + duplicates.length,
          imported: insertedStudents.length,
          skippedDuplicates: duplicates.length,
          invalidRows: invalid.length,
        },
      },
      req,
    });

    res.status(201).json({
      success: true,
      message: `${insertedStudents.length} students imported successfully.`,
      data: {
        imported: insertedStudents.length,
        skipped: duplicates.length,
        invalid: invalid.length,
        duplicates,
        invalidRows: invalid,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    List all students with filters
 * @route   GET /api/admin/students
 * @access  Admin
 */
const listStudents = async (req, res, next) => {
  try {
    const { dept, tier, status, search, page = 1, limit = 50 } = req.query;
    const filter = { role: 'student' };

    if (dept) filter.department = dept;
    if (tier) filter.tierEligibility = tier;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNo: { $regex: search, $options: 'i' } },
      ];
    }

    // Status filter requires aggregation with submissions
    let students;
    let total;

    if (status) {
      // For status filtering, we need to join with submissions
      const pipeline = [
        { $match: filter },
        {
          $lookup: {
            from: 'submissions',
            localField: '_id',
            foreignField: 'student',
            as: 'submissions',
          },
        },
      ];

      if (status === 'pending') {
        pipeline.push({
          $match: { 'submissions.status': 'pending' },
        });
      } else if (status === 'approved') {
        pipeline.push({
          $match: {
            submissions: { $not: { $elemMatch: { status: 'pending' } } },
            'submissions.0': { $exists: true },
          },
        });
      } else if (status === 'notStarted') {
        pipeline.push({
          $match: { submissions: { $size: 0 } },
        });
      }

      pipeline.push({ $project: { submissions: 0, passwordHash: 0 } });
      pipeline.push({ $skip: (Number(page) - 1) * Number(limit) });
      pipeline.push({ $limit: Number(limit) });

      students = await User.aggregate(pipeline);
      total = students.length;
    } else {
      total = await User.countDocuments(filter);
      students = await User.find(filter)
        .select('-passwordHash')
        .sort({ rollNo: 1 })
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));
    }

    res.json({
      success: true,
      data: {
        students,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get full student detail with submissions and score breakdown
 * @route   GET /api/admin/students/:id
 * @access  Admin
 */
const getStudentDetail = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id).select('-passwordHash');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    // Get all submissions grouped by checkpoint
    const submissions = await Submission.find({
      student: req.params.id,
      isSuperseded: false,
    })
      .sort({ submittedAt: -1 })
      .populate('reviewedBy', 'name rollNo');

    // Get checkpoints for labels
    const checkpoints = await Checkpoint.find({});

    // Group submissions by checkpoint
    const submissionsByCheckpoint = {};
    for (const cp of checkpoints) {
      submissionsByCheckpoint[cp.code] = {
        checkpoint: cp,
        submissions: submissions.filter((s) => s.checkpointCode === cp.code),
      };
    }

    // Get score breakdown
    // We use cached values from user but also provide live breakdown
    const scoreBreakdown = {};
    for (const [code, group] of Object.entries(submissionsByCheckpoint)) {
      const approved = group.submissions.filter((s) => s.status === 'approved');
      scoreBreakdown[code] = {
        name: group.checkpoint.name,
        totalMarks: approved.reduce((sum, s) => sum + s.marksAwarded, 0),
        approvedCount: approved.length,
        pendingCount: group.submissions.filter((s) => s.status === 'pending').length,
        rejectedCount: group.submissions.filter((s) => s.status === 'rejected').length,
      };
    }

    // Get audit logs for this student
    const auditLogs = await AuditLog.find({
      'affectedStudent.studentId': req.params.id,
    })
      .sort({ timestamp: -1 })
      .limit(50);

    res.json({
      success: true,
      data: {
        student,
        submissionsByCheckpoint,
        scoreBreakdown,
        auditLogs,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset student password to roll number
 * @route   POST /api/admin/students/:id/reset-password
 * @access  Admin
 */
const resetPassword = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const salt = await bcrypt.genSalt(12);
    student.passwordHash = await bcrypt.hash(student.rollNo, salt);
    student.isFirstLogin = true;
    await student.save();

    await createAuditLog({
      action: 'PASSWORD_RESET',
      performedBy: req.user,
      affectedStudent: student,
      req,
    });

    res.json({
      success: true,
      message: `Password for ${student.rollNo} has been reset.`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Soft-delete student
 * @route   PATCH /api/admin/students/:id/deactivate
 * @access  Admin
 */
const deactivateStudent = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    student.isActive = false;
    await student.save();

    await createAuditLog({
      action: 'STUDENT_DEACTIVATED',
      performedBy: req.user,
      affectedStudent: student,
      req,
    });

    res.json({
      success: true,
      message: `Student ${student.rollNo} has been deactivated.`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all pending submissions (verification queue)
 * @route   GET /api/admin/queue
 * @access  Admin
 */
const getVerificationQueue = async (req, res, next) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const total = await Submission.countDocuments({ status: 'pending', isSuperseded: false });
    const submissions = await Submission.find({ status: 'pending', isSuperseded: false })
      .populate('student', 'name rollNo department')
      .sort({ submittedAt: 1 }) // Oldest first
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    // Enrich with checkpoint/subItem labels
    const checkpoints = await Checkpoint.find({});
    const cpMap = {};
    for (const cp of checkpoints) {
      cpMap[cp.code] = cp;
    }

    const enriched = submissions.map((sub) => {
      const cp = cpMap[sub.checkpointCode];
      const subItem = cp?.subItems?.find((si) => si.code === sub.subItemCode);
      return {
        ...sub.toObject(),
        checkpointName: cp?.name || sub.checkpointCode,
        subItemLabel: subItem?.label || sub.subItemCode,
        maxMarks: subItem?.marksOnApproval || 0,
      };
    });

    res.json({
      success: true,
      data: {
        submissions: enriched,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Review a submission (approve/reject) — USES TRANSACTION
 * @route   PATCH /api/admin/submissions/:submissionId/review
 * @access  Admin
 */
const reviewSubmission = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { action, marksAwarded, teacherNote } = req.body;
    const { submissionId } = req.params;

    if (!action || !['approve', 'reject'].includes(action)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Action must be "approve" or "reject".',
      });
    }

    if (action === 'reject' && !teacherNote) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Teacher note is required when rejecting a submission.',
      });
    }

    // 1. Find submission
    const submission = await Submission.findById(submissionId).session(session);
    if (!submission) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }

    // Get the student for audit log
    const student = await User.findById(submission.student).session(session);
    const previousTier = student.tierEligibility;
    const previousStatus = submission.status;

    // 2. Update submission
    submission.status = action === 'approve' ? 'approved' : 'rejected';
    submission.marksAwarded = action === 'approve' ? (marksAwarded || 0) : 0;
    submission.teacherNote = teacherNote || '';
    submission.reviewedBy = req.user._id;
    submission.reviewedAt = new Date();
    await submission.save({ session });

    // 3. Recalculate student score
    const scoreResult = await calculateStudentScore(submission.student, session);

    // 4. Create immutable audit log entry
    await createAuditLog({
      action: action === 'approve' ? 'SUBMISSION_APPROVED' : 'SUBMISSION_REJECTED',
      performedBy: req.user,
      affectedStudent: student,
      details: {
        checkpointCode: submission.checkpointCode,
        subItemCode: submission.subItemCode,
        previousStatus,
        newStatus: submission.status,
        marksAwarded: submission.marksAwarded,
        teacherNote: submission.teacherNote,
        previousTier,
        newTier: scoreResult.tierEligibility,
      },
      req,
      session,
    });

    // 5. Commit transaction
    await session.commitTransaction();

    res.json({
      success: true,
      message: `Submission ${action}d successfully.`,
      data: {
        submission,
        scoreUpdate: scoreResult,
      },
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

/**
 * @desc    Get shortlist by tier
 * @route   GET /api/admin/shortlist
 * @access  Admin
 */
const getShortlist = async (req, res, next) => {
  try {
    const { tier } = req.query;

    // Students who qualify for a tier also qualify for all lower tiers
    let tierFilter;
    if (tier === 'above_10lpa') {
      tierFilter = { tierEligibility: 'above_10lpa' };
    } else if (tier === 'above_5lpa') {
      tierFilter = { tierEligibility: { $in: ['above_10lpa', 'above_5lpa'] } };
    } else if (tier === 'upto_5lpa') {
      tierFilter = { tierEligibility: { $in: ['above_10lpa', 'above_5lpa', 'upto_5lpa'] } };
    } else {
      tierFilter = { tierEligibility: { $ne: 'not_eligible' } };
    }

    const students = await User.find({
      role: 'student',
      isActive: true,
      ...tierFilter,
    })
      .select('-passwordHash')
      .sort({ totalMarks: -1 });

    // Get score breakdown for each student
    const checkpoints = await Checkpoint.find({});
    const result = await Promise.all(
      students.map(async (student) => {
        const submissions = await Submission.find({
          student: student._id,
          status: 'approved',
          isSuperseded: false,
        });

        const breakdown = {};
        for (const cp of checkpoints) {
          const cpSubs = submissions.filter((s) => s.checkpointCode === cp.code);
          breakdown[cp.code] = {
            name: cp.name,
            marks: cpSubs.reduce((sum, s) => sum + s.marksAwarded, 0),
          };
        }

        return {
          ...student.toObject(),
          checkpointBreakdown: breakdown,
        };
      })
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export students as CSV
 * @route   GET /api/admin/export
 * @access  Admin
 */
const exportCSV = async (req, res, next) => {
  try {
    const { tier } = req.query;

    let tierFilter;
    if (tier === 'above_10lpa') {
      tierFilter = { tierEligibility: 'above_10lpa' };
    } else if (tier === 'above_5lpa') {
      tierFilter = { tierEligibility: { $in: ['above_10lpa', 'above_5lpa'] } };
    } else if (tier === 'upto_5lpa') {
      tierFilter = { tierEligibility: { $in: ['above_10lpa', 'above_5lpa', 'upto_5lpa'] } };
    } else {
      tierFilter = {};
    }

    const students = await User.find({
      role: 'student',
      isActive: true,
      ...tierFilter,
    })
      .select('-passwordHash')
      .sort({ totalMarks: -1 });

    const checkpoints = await Checkpoint.find({});

    // Build CSV header
    const cpHeaders = checkpoints.map((cp) => cp.name);
    const csvHeader = ['Name', 'Roll No', 'Department', 'Verified Marks', 'Tier', ...cpHeaders, 'Export Time', 'Exported By'].join(',');

    // Build CSV rows
    const rows = await Promise.all(
      students.map(async (student) => {
        const submissions = await Submission.find({
          student: student._id,
          status: 'approved',
          isSuperseded: false,
        });

        const cpValues = checkpoints.map((cp) => {
          const cpSubs = submissions.filter((s) => s.checkpointCode === cp.code);
          return cpSubs.reduce((sum, s) => sum + s.marksAwarded, 0);
        });

        const tierLabel = {
          above_10lpa: 'Above 10 LPA',
          above_5lpa: 'Above 5 LPA',
          upto_5lpa: 'Upto 5 LPA',
          not_eligible: 'Not Eligible',
        }[student.tierEligibility] || 'Not Eligible';

        return [
          `"${student.name}"`,
          student.rollNo,
          `"${student.department}"`,
          student.totalMarks,
          tierLabel,
          ...cpValues,
          new Date().toISOString(),
          req.user.name,
        ].join(',');
      })
    );

    const csv = [csvHeader, ...rows].join('\n');

    // Write audit log
    await createAuditLog({
      action: 'EXPORT_GENERATED',
      performedBy: req.user,
      details: {
        metadata: {
          tier: tier || 'all',
          studentCount: students.length,
          generatedAt: new Date().toISOString(),
        },
      },
      req,
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=placement_shortlist_${tier || 'all'}_${Date.now()}.csv`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get audit logs (paginated)
 * @route   GET /api/admin/audit-logs
 * @access  Admin
 */
const getAuditLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 30, adminId, studentId, action } = req.query;
    const filter = {};

    if (adminId) filter['performedBy.adminId'] = adminId;
    if (studentId) filter['affectedStudent.studentId'] = studentId;
    if (action) filter.action = action;

    const total = await AuditLog.countDocuments(filter);
    const logs = await AuditLog.find(filter)
      .sort({ timestamp: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      success: true,
      data: {
        logs,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update checkpoint deadline
 * @route   PATCH /api/admin/checkpoints/:code/deadline
 * @access  Admin
 */
const updateDeadline = async (req, res, next) => {
  try {
    const { code } = req.params;
    const { deadline } = req.body;

    if (!deadline) {
      return res.status(400).json({ success: false, message: 'Deadline is required.' });
    }

    const checkpoint = await Checkpoint.findOne({ code });
    if (!checkpoint) {
      return res.status(404).json({ success: false, message: 'Checkpoint not found.' });
    }

    const previousDeadline = checkpoint.deadline;
    checkpoint.deadline = new Date(deadline);
    await checkpoint.save();

    await createAuditLog({
      action: 'DEADLINE_UPDATED',
      performedBy: req.user,
      details: {
        checkpointCode: code,
        metadata: {
          previousDeadline,
          newDeadline: checkpoint.deadline,
          checkpointName: checkpoint.name,
        },
      },
      req,
    });

    res.json({
      success: true,
      message: `Deadline for "${checkpoint.name}" updated.`,
      data: checkpoint,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all checkpoints
 * @route   GET /api/admin/checkpoints
 * @access  Admin
 */
const getCheckpoints = async (req, res, next) => {
  try {
    const checkpoints = await Checkpoint.find({}).sort({ code: 1 });
    res.json({ success: true, data: checkpoints });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  importStudents,
  listStudents,
  getStudentDetail,
  resetPassword,
  deactivateStudent,
  getVerificationQueue,
  reviewSubmission,
  getShortlist,
  exportCSV,
  getAuditLogs,
  updateDeadline,
  getCheckpoints,
};
