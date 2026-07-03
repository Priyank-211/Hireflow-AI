import Application from "../models/Application.js";
import User from "../models/User.js";
import Job from "../models/Job.js";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";
import { runBackgroundScreening } from "../services/aiService.js";

// @desc    Apply to a job posting with PDF resume
// @route   POST /api/applications
// @access  Private (Candidate only)
export const applyToJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    // Configure Cloudinary lazily at runtime after dotenv config has run
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    // Check authorization: must be candidate
    const user = await User.findById(req.user.id);
    if (!user || user.role !== "candidate") {
      // Cleanup uploaded file if authorization fails
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }
      return res.status(403).json({
        message: "Access Denied: Only candidates can apply to jobs",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please upload your resume in PDF format",
      });
    }

    if (!jobId) {
      // Cleanup file if jobId is missing
      fs.unlink(req.file.path, () => {});
      return res.status(400).json({
        message: "Please provide a valid jobId",
      });
    }

    // Verify job exists
    const job = await Job.findById(jobId);
    if (!job) {
      fs.unlink(req.file.path, () => {});
      return res.status(404).json({
        message: "Job posting not found",
      });
    }

    // Check for duplicate application
    const alreadyApplied = await Application.findOne({
      candidate: req.user.id,
      job: jobId,
    });
    if (alreadyApplied) {
      fs.unlink(req.file.path, () => {});
      return res.status(400).json({
        message: "You have already applied to this job posting",
      });
    }

    // Upload to Cloudinary
    let cloudinaryResult;
    try {
      cloudinaryResult = await cloudinary.uploader.upload(req.file.path, {
        resource_type: "auto",
        folder: "resumes",
      });
    } catch (uploadError) {
      console.error("Cloudinary upload error:", uploadError);
      // Clean up local temp file
      fs.unlink(req.file.path, () => {});
      return res.status(500).json({
        message: `Failed to upload resume to Cloudinary storage: ${uploadError.message || JSON.stringify(uploadError)}`,
      });
    }

    const application = await Application.create({
      candidate: req.user.id,
      job: jobId,
      resumeUrl: cloudinaryResult.secure_url,
      resumeName: req.file.originalname,
      status: "Screening",
      matchScore: "In Review",
    });

    // Start background screening asynchronously
    runBackgroundScreening(application._id, req.file.path, job);

    return res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    console.error("Apply to job error:", error);
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    return res.status(500).json({
      message: "Server Error",
    });
  }
};

// @desc    Get candidate's own applications
// @route   GET /api/applications/my
// @access  Private (Candidate only)
export const getCandidateApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user.id })
      .populate("job", "title department location type")
      .sort({ createdAt: -1 });

    return res.status(200).json(applications);
  } catch (error) {
    console.error("Get candidate applications error:", error);
    return res.status(500).json({
      message: "Server Error",
    });
  }
};

// @desc    Get applications for recruiter's jobs
// @route   GET /api/applications/recruiter
// @access  Private (Recruiter only)
export const getRecruiterApplications = async (req, res) => {
  try {
    // 1. Get all jobs posted by this recruiter
    const jobs = await Job.find({ postedBy: req.user.id });
    const jobIds = jobs.map((job) => job._id);

    // 2. Get applications for these jobs
    const applications = await Application.find({ job: { $in: jobIds } })
      .populate("candidate", "name email")
      .populate("job", "title department location type")
      .sort({ createdAt: -1 });

    return res.status(200).json(applications);
  } catch (error) {
    console.error("Get recruiter applications error:", error);
    return res.status(500).json({
      message: "Server Error",
    });
  }
};

// @desc    Get single application details by ID
// @route   GET /api/applications/:id
// @access  Private (Candidate and Recruiter)
export const getApplicationDetails = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate("candidate", "name email")
      .populate("job", "title department location type description");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check authorization (must be the candidate who applied, or the recruiter who posted the job)
    const isCandidate = application.candidate._id.toString() === req.user.id;
    
    // Verify recruiter authorization
    let isRecruiter = false;
    const user = await User.findById(req.user.id);
    if (user && user.role === "recruiter") {
      const job = await Job.findById(application.job._id);
      if (job && job.postedBy.toString() === req.user.id) {
        isRecruiter = true;
      }
    }

    if (!isCandidate && !isRecruiter) {
      return res.status(403).json({ message: "Access Denied: Unauthorized to view application details" });
    }

    return res.status(200).json(application);
  } catch (error) {
    console.error("Get application details error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Retry AI Resume screening for failed applications
// @route   POST /api/applications/:id/retry
// @access  Private (Recruiter only)
export const retryScreening = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate("candidate", "name email")
      .populate("job", "title description postedBy");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check authorization: must be the recruiter who posted the job
    const user = await User.findById(req.user.id);
    if (!user || user.role !== "recruiter") {
      return res.status(403).json({ message: "Access Denied: Only recruiters can retry screening" });
    }

    const job = application.job;
    if (!job || job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access Denied: You did not post this job" });
    }

    // Set application status back to Screening and matchScore to In Review
    application.status = "Screening";
    application.matchScore = "In Review";
    application.analysis = undefined;
    application.analysisDate = undefined;
    await application.save();

    // Trigger analysis asynchronously in the background using the stored resumeUrl
    runBackgroundScreening(application._id, application.resumeUrl, job);

    return res.status(200).json({
      message: "AI screening restarted successfully",
      application,
    });
  } catch (error) {
    console.error("Retry screening error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};
