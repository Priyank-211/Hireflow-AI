import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    resumeUrl: {
      type: String,
      required: true,
    },
    resumeName: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Applied", "Screening", "Interview", "Decision", "Shortlisted", "Review", "Rejected", "Analysis Failed", "Interview Scheduled"],
      default: "Screening",
      required: true,
    },
    matchScore: {
      type: String,
      default: "In Review",
      required: true,
    },
    analysis: {
      type: Object,
      required: false,
    },
    analysisDate: {
      type: Date,
      required: false,
    },
    interview: {
      date: {
        type: String,
        required: false,
      },
      time: {
        type: String,
        required: false,
      },
      mode: {
        type: String,
        enum: ["Online", "Offline"],
        required: false,
      },
      meetingLink: {
        type: String,
        required: false,
      },
      officeAddress: {
        type: String,
        required: false,
      },
      notes: {
        type: String,
        required: false,
      },
      mailSent: {
        type: Boolean,
        default: false,
      },
      mailSentAt: {
        type: Date,
        required: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

const Application = mongoose.model("Application", applicationSchema);

export default Application;
