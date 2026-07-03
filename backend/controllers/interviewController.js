import Application from "../models/Application.js";
import User from "../models/User.js";
import { sendInterviewEmail } from "../services/emailService.js";

/**
 * @desc    Schedule interview & send email invitation
 * @route   POST /api/interviews/schedule
 * @access  Private (Recruiter only)
 */
export const scheduleInterview = async (req, res) => {
  try {
    const {
      applicationId,
      date,
      time,
      mode,
      meetingLink,
      officeAddress,
      notes,
    } = req.body;

    // 1. Validate inputs
    if (!applicationId || !date || !time || !mode) {
      return res.status(400).json({
        message: "Please fill in all required fields (applicationId, date, time, mode)",
      });
    }

    if (mode !== "Online" && mode !== "Offline") {
      return res.status(400).json({
        message: "Invalid mode. Must be either 'Online' or 'Offline'",
      });
    }

    if (mode === "Online" && !meetingLink) {
      return res.status(400).json({
        message: "Meeting link is required for Online interviews",
      });
    }

    if (mode === "Offline" && !officeAddress) {
      return res.status(400).json({
        message: "Office address is required for Offline interviews",
      });
    }

    // 2. Retrieve application and verify authorization
    const application = await Application.findById(applicationId)
      .populate("candidate", "name email")
      .populate("job", "title postedBy");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check authorization: must be a recruiter and must have posted the job
    const user = await User.findById(req.user.id);
    if (!user || user.role !== "recruiter") {
      return res.status(403).json({
        message: "Access Denied: Only recruiters can schedule interviews",
      });
    }

    if (application.job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Access Denied: You are not authorized to schedule interviews for this job",
      });
    }

    // 3. Send email using Nodemailer.
    // If it fails, catch error and return 500 error code. Do not update DB status.
    const candidateName = application.candidate.name;
    const candidateEmail = application.candidate.email;
    const jobTitle = application.job.title;

    let emailResult;
    try {
      emailResult = await sendInterviewEmail({
        candidateName,
        candidateEmail,
        jobTitle,
        date,
        time,
        mode,
        meetingLink: mode === "Online" ? meetingLink : undefined,
        officeAddress: mode === "Offline" ? officeAddress : undefined,
        notes,
        recruiterName: user.name,
        recruiterEmail: user.email,
      });
    } catch (emailError) {
      console.error("Nodemailer scheduling mail failed:", emailError);
      return res.status(500).json({
        message: "Email sending failed. Please try again.",
        error: emailError.message,
      });
    }

    // 4. If email succeeds, save interview details & update status
    application.interview = {
      date,
      time,
      mode,
      meetingLink: mode === "Online" ? meetingLink : undefined,
      officeAddress: mode === "Offline" ? officeAddress : undefined,
      notes,
      mailSent: true,
      mailSentAt: new Date(),
    };
    application.status = "Interview Scheduled";

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Interview scheduled and email invitation sent successfully",
      application,
      emailPreviewUrl: emailResult.testUrl || null,
    });
  } catch (error) {
    console.error("Schedule interview error:", error);
    return res.status(500).json({
      message: "Server Error",
    });
  }
};
