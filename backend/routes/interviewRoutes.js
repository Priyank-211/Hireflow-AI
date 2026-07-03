import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { scheduleInterview } from "../controllers/interviewController.js";

const router = express.Router();

router.post("/schedule", protect, scheduleInterview);

export default router;
