const Submission = require('../models/Submission.model');
const Checkpoint = require('../models/Checkpoint.model');
const { uploadToCloudinary, deleteFromCloudinary } = require('../middleware/upload.middleware');

/**
 * @desc    Create or resubmit a proof submission
 * @route   POST /api/student/submissions
 * @access  Student
 */
const createSubmission = async (req, res, next) => {
  try {
    const { checkpointCode, subItemCode, proofType, proofUrl: linkUrl } = req.body;
    const studentId = req.user._id;

    // Validate required fields
    if (!checkpointCode || !subItemCode || !proofType) {
      return res.status(400).json({
        success: false,
        message: 'checkpointCode, subItemCode, and proofType are required.',
      });
    }

    // Validate checkpoint and subItem exist
    const checkpoint = await Checkpoint.findOne({ code: checkpointCode });
    if (!checkpoint) {
      return res.status(404).json({ success: false, message: 'Checkpoint not found.' });
    }

    const subItem = checkpoint.subItems.find((si) => si.code === subItemCode);
    if (!subItem) {
      return res.status(404).json({ success: false, message: 'Sub-item not found.' });
    }

    // Check deadline
    if (new Date() > new Date(checkpoint.deadline)) {
      return res.status(400).json({
        success: false,
        message: 'Deadline has passed for this checkpoint.',
      });
    }

    // Determine proof URL
    let proofUrl = '';
    let proofPublicId = '';

    if (proofType === 'link') {
      if (!linkUrl) {
        return res.status(400).json({
          success: false,
          message: 'Proof URL is required for link type submissions.',
        });
      }
      proofUrl = linkUrl;
    } else if (proofType === 'image' || proofType === 'pdf') {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'File upload is required for image/PDF type submissions.',
        });
      }

      // Upload to Cloudinary
      try {
        const uploadResult = await uploadToCloudinary(
          req.file.buffer,
          `placement-portal/${studentId}/${checkpointCode}`
        );
        proofUrl = uploadResult.url;
        proofPublicId = uploadResult.publicId;
      } catch (uploadError) {
        return res.status(500).json({
          success: false,
          message: 'File upload failed. Please try again.',
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'proofType must be "image", "pdf", or "link".',
      });
    }

    // Mark any existing non-superseded submission for this subItem as superseded
    const existingSubmission = await Submission.findOne({
      student: studentId,
      checkpointCode,
      subItemCode,
      isSuperseded: false,
    });

    if (existingSubmission) {
      existingSubmission.isSuperseded = true;
      await existingSubmission.save();

      // Optionally delete old file from Cloudinary
      if (existingSubmission.proofPublicId) {
        await deleteFromCloudinary(existingSubmission.proofPublicId);
      }
    }

    // Create new submission
    const submission = await Submission.create({
      student: studentId,
      checkpointCode,
      subItemCode,
      proofType,
      proofUrl,
      proofPublicId,
      status: 'pending',
      marksAwarded: 0,
    });

    res.status(201).json({
      success: true,
      message: existingSubmission
        ? 'Proof re-submitted successfully. Previous submission has been superseded.'
        : 'Proof submitted successfully.',
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createSubmission };
