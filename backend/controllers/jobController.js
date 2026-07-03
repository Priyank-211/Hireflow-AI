import Job from "../models/Job.js";
import User from "../models/User.js";

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (Recruiter only)
export const createJob = async (req, res) => {
  try {
    const { title, department, location, type, description, requiredSkills } = req.body;

    // Check authorization: must be recruiter
    const user = await User.findById(req.user.id);
    if (!user || user.role !== "recruiter") {
      return res.status(403).json({
        message: "Access Denied: Only recruiters can post jobs",
      });
    }

    if (!title || !department || !location || !type) {
      return res.status(400).json({
        message: "Please fill in all required fields (title, department, location, type)",
      });
    }

    // Parse requiredSkills: accept array or comma-separated string
    let skillsArray = [];
    if (Array.isArray(requiredSkills)) {
      skillsArray = requiredSkills.filter((s) => s.trim() !== "");
    } else if (typeof requiredSkills === "string" && requiredSkills.trim()) {
      skillsArray = requiredSkills
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s !== "");
    }

    const job = await Job.create({
      title,
      department,
      location,
      type,
      description,
      requiredSkills: skillsArray,
      postedBy: req.user.id,
    });

    return res.status(201).json({
      message: "Job posted successfully",
      job,
    });
  } catch (error) {
    console.error("Create job error:", error);
    return res.status(500).json({
      message: "Server Error",
    });
  }
};

// @desc    Get job postings
// @route   GET /api/jobs
// @access  Private (Recruiter sees own, Candidate sees all)
export const getJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    let query = {};
    if (user.role === "recruiter") {
      query = { postedBy: req.user.id };
    }

    const jobs = await Job.find(query).sort({ date: -1 });

    return res.status(200).json(jobs);
  } catch (error) {
    console.error("Get jobs error:", error);
    return res.status(500).json({
      message: "Server Error",
    });
  }
};
