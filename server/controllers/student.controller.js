const Submission = require('../models/Submission.model');
const Checkpoint = require('../models/Checkpoint.model');
const User = require('../models/User.model');
const { createAuditLog } = require('../utils/auditLogger');

/**
 * @desc    Get student dashboard data
 * @route   GET /api/student/dashboard
 * @access  Student
 */
const getDashboard = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const student = await User.findById(studentId);

    // Get all non-superseded submissions
    const submissions = await Submission.find({
      student: studentId,
      isSuperseded: false,
    });

    // Count by status
    const statusCounts = {
      approved: submissions.filter((s) => s.status === 'approved').length,
      pending: submissions.filter((s) => s.status === 'pending').length,
      rejected: submissions.filter((s) => s.status === 'rejected').length,
    };

    // Get all checkpoints
    const checkpoints = await Checkpoint.find({ isActive: true }).sort({ code: 1 });

    // Build checkpoint cards data
    const checkpointCards = checkpoints.map((cp) => {
      const cpSubs = submissions.filter((s) => s.checkpointCode === cp.code);
      const approvedMarks = cpSubs
        .filter((s) => s.status === 'approved')
        .reduce((sum, s) => sum + s.marksAwarded, 0);

      const totalSubItems = cp.subItems.length;
      const submittedSubItems = new Set(cpSubs.map((s) => s.subItemCode)).size;
      const approvedSubItems = new Set(
        cpSubs.filter((s) => s.status === 'approved').map((s) => s.subItemCode)
      ).size;

      let statusDot;
      if (approvedSubItems === totalSubItems && totalSubItems > 0) {
        statusDot = 'all_approved';
      } else if (submittedSubItems > 0) {
        statusDot = 'partial';
      } else if (new Date() > new Date(cp.deadline)) {
        statusDot = 'deadline_passed';
      } else {
        statusDot = 'not_started';
      }

      return {
        code: cp.code,
        name: cp.name,
        deadline: cp.deadline,
        verifiedMarks: approvedMarks,
        maxMarks: cp.tiers.tier3.maxMarks,
        totalSubItems,
        submittedSubItems,
        approvedSubItems,
        statusDot,
      };
    });

    res.json({
      success: true,
      data: {
        student: {
          name: student.name,
          rollNo: student.rollNo,
          department: student.department,
          batch: student.batch,
          totalMarks: student.totalMarks,
          tierEligibility: student.tierEligibility,
          hasGateScore: student.hasGateScore,
          gateConfirmed: student.gateConfirmed,
          gateExemptedCheckpoints: student.gateExemptedCheckpoints,
        },
        statusCounts,
        checkpointCards,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all checkpoints with student's submission status per subItem
 * @route   GET /api/student/checkpoints
 * @access  Student
 */
const getCheckpoints = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const checkpoints = await Checkpoint.find({ isActive: true }).sort({ code: 1 });

    // Get this student's non-superseded submissions
    const submissions = await Submission.find({
      student: studentId,
      isSuperseded: false,
    });

    // Build response with submission status per subItem
    const result = checkpoints.map((cp) => {
      const subItemsWithStatus = cp.subItems.map((si) => {
        const sub = submissions.find(
          (s) => s.checkpointCode === cp.code && s.subItemCode === si.code
        );

        return {
          code: si.code,
          label: si.label,
          tier: si.tier,
          marksOnApproval: si.marksOnApproval,
          submission: sub
            ? {
                _id: sub._id,
                status: sub.status,
                marksAwarded: sub.marksAwarded,
                teacherNote: sub.teacherNote,
                proofUrl: sub.proofUrl,
                proofType: sub.proofType,
                submittedAt: sub.submittedAt,
                reviewedAt: sub.reviewedAt,
              }
            : null,
        };
      });

      return {
        code: cp.code,
        name: cp.name,
        deadline: cp.deadline,
        tiers: cp.tiers,
        subItems: subItemsWithStatus,
      };
    });

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all student submissions grouped by checkpoint
 * @route   GET /api/student/submissions
 * @access  Student
 */
const getSubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({
      student: req.user._id,
      isSuperseded: false,
    })
      .sort({ submittedAt: -1 })
      .populate('reviewedBy', 'name');

    // Group by checkpoint
    const grouped = {};
    for (const sub of submissions) {
      if (!grouped[sub.checkpointCode]) {
        grouped[sub.checkpointCode] = [];
      }
      grouped[sub.checkpointCode].push(sub);
    }

    res.json({ success: true, data: grouped });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update GATE score status
 * @route   PATCH /api/student/gate
 * @access  Student
 */
const updateGateStatus = async (req, res, next) => {
  try {
    const { hasGateScore, gateExemptedCheckpoints } = req.body;
    const student = await User.findById(req.user._id);

    // Check if already confirmed
    if (student.gateConfirmed) {
      return res.status(400).json({
        success: false,
        message: 'GATE exemptions are already confirmed and cannot be changed. Contact admin.',
      });
    }

    if (hasGateScore && (!gateExemptedCheckpoints || gateExemptedCheckpoints.length === 0)) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one checkpoint to exempt.',
      });
    }

    if (gateExemptedCheckpoints && gateExemptedCheckpoints.length > 3) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 3 checkpoints can be exempted.',
      });
    }

    // Validate checkpoint codes
    const validCodes = [
      'coding_problems', 'open_source', 'competition', 'certificates',
      'cp_rating', 'project', 'aptitude', 'weekly_skillrank',
    ];
    if (gateExemptedCheckpoints) {
      for (const code of gateExemptedCheckpoints) {
        if (!validCodes.includes(code)) {
          return res.status(400).json({
            success: false,
            message: `Invalid checkpoint code: ${code}`,
          });
        }
      }
    }

    student.hasGateScore = hasGateScore;
    student.gateExemptedCheckpoints = hasGateScore ? gateExemptedCheckpoints : [];
    student.gateConfirmed = hasGateScore; // Lock it once set
    await student.save();

    // Create audit log (student action, but logged for integrity)
    await createAuditLog({
      action: 'GATE_FLAG_SET',
      performedBy: {
        adminId: student._id, // Student is performing, but we need an ID
        adminName: student.name,
        adminRollNo: student.rollNo,
      },
      affectedStudent: student,
      details: {
        metadata: {
          hasGateScore,
          gateExemptedCheckpoints: student.gateExemptedCheckpoints,
        },
      },
      req,
    });

    res.json({
      success: true,
      message: hasGateScore
        ? 'GATE exemptions confirmed. This cannot be changed.'
        : 'GATE score status updated.',
      data: {
        hasGateScore: student.hasGateScore,
        gateExemptedCheckpoints: student.gateExemptedCheckpoints,
        gateConfirmed: student.gateConfirmed,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  getCheckpoints,
  getSubmissions,
  updateGateStatus,
};
