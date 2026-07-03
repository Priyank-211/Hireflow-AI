import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createJob, getJobs } from "../controllers/jobController.js";

const router = express.Router();

router.post("/", protect, createJob);
router.get("/", protect, getJobs);

export default router;
