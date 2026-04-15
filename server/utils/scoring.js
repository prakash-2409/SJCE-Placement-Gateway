const Submission = require('../models/Submission.model');
const User = require('../models/User.model');
const Checkpoint = require('../models/Checkpoint.model');

/**
 * Calculates verified marks and tier eligibility for a student.
 * MUST be called inside a MongoDB session/transaction whenever
 * a submission status changes.
 *
 * @param {string} studentId - The student's ObjectId
 * @param {import('mongoose').ClientSession} session - Active mongoose session
 * @returns {Promise<{
 *   totalMarks: number,
 *   tierEligibility: string,
 *   breakdownByCheckpoint: Object,
 *   gateExemptionsApplied: string[]
 * }>}
 */
async function calculateStudentScore(studentId, session) {
  // 1. Fetch student (with gateExemptedCheckpoints)
  const student = await User.findById(studentId).session(session);
  if (!student) {
    throw new Error(`Student not found: ${studentId}`);
  }

  // 2. Fetch all non-superseded, APPROVED submissions for this student
  const approvedSubmissions = await Submission.find({
    student: studentId,
    status: 'approved',
    isSuperseded: false,
  }).session(session);

  // 3. Group by checkpointCode, sum marksAwarded
  const breakdownByCheckpoint = {};
  for (const sub of approvedSubmissions) {
    if (!breakdownByCheckpoint[sub.checkpointCode]) {
      breakdownByCheckpoint[sub.checkpointCode] = {
        checkpointCode: sub.checkpointCode,
        totalMarks: 0,
        approvedCount: 0,
        subItems: [],
      };
    }
    breakdownByCheckpoint[sub.checkpointCode].totalMarks += sub.marksAwarded;
    breakdownByCheckpoint[sub.checkpointCode].approvedCount += 1;
    breakdownByCheckpoint[sub.checkpointCode].subItems.push({
      subItemCode: sub.subItemCode,
      marksAwarded: sub.marksAwarded,
    });
  }

  // 4. If hasGateScore, ignore the checkpoints in gateExemptedCheckpoints
  const gateExemptionsApplied = [];
  let totalMarks = 0;

  if (student.hasGateScore && student.gateExemptedCheckpoints.length > 0) {
    // Fetch checkpoint configs to get max marks for exempted checkpoints
    const allCheckpoints = await Checkpoint.find({}).session(session);
    const checkpointMap = {};
    for (const cp of allCheckpoints) {
      checkpointMap[cp.code] = cp;
    }

    for (const [code, breakdown] of Object.entries(breakdownByCheckpoint)) {
      if (student.gateExemptedCheckpoints.includes(code)) {
        // Gate-exempted checkpoint — award maximum tier3 marks
        const cp = checkpointMap[code];
        if (cp && cp.tiers && cp.tiers.tier3) {
          breakdown.totalMarks = cp.tiers.tier3.maxMarks;
          breakdown.gateExempted = true;
          gateExemptionsApplied.push(code);
        }
      }
      totalMarks += breakdown.totalMarks;
    }

    // Also add exempted checkpoints that have no submissions
    for (const exemptedCode of student.gateExemptedCheckpoints) {
      if (!breakdownByCheckpoint[exemptedCode]) {
        const cp = checkpointMap[exemptedCode];
        if (cp && cp.tiers && cp.tiers.tier3) {
          breakdownByCheckpoint[exemptedCode] = {
            checkpointCode: exemptedCode,
            totalMarks: cp.tiers.tier3.maxMarks,
            approvedCount: 0,
            subItems: [],
            gateExempted: true,
          };
          totalMarks += cp.tiers.tier3.maxMarks;
          gateExemptionsApplied.push(exemptedCode);
        }
      }
    }
  } else {
    // No GATE exemptions — simple sum
    for (const breakdown of Object.values(breakdownByCheckpoint)) {
      totalMarks += breakdown.totalMarks;
    }
  }

  // 5. Determine tier
  let tierEligibility;
  if (totalMarks >= 260) {
    tierEligibility = 'above_10lpa';
  } else if (totalMarks >= 130) {
    tierEligibility = 'above_5lpa';
  } else if (totalMarks >= 70) {
    tierEligibility = 'upto_5lpa';
  } else {
    tierEligibility = 'not_eligible';
  }

  // 6. Update User document with cached scoring fields
  await User.findByIdAndUpdate(
    studentId,
    { totalMarks, tierEligibility },
    { session }
  );

  // 7. Return full breakdown
  return {
    totalMarks,
    tierEligibility,
    breakdownByCheckpoint,
    gateExemptionsApplied,
  };
}

module.exports = { calculateStudentScore };
