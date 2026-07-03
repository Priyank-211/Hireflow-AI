import fs from "fs";
import axios from "axios";
import { createRequire } from "module";
import Application from "../models/Application.js";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");


// @desc    Extract resume text from file path, buffer, or public URL
export const extractResumeText = async (source) => {
  let dataBuffer;
  if (typeof source === "string" && source.startsWith("http")) {
    const response = await axios.get(source, { responseType: "arraybuffer" });
    dataBuffer = Buffer.from(response.data);
  } else if (typeof source === "string") {
    dataBuffer = fs.readFileSync(source);
  } else {
    dataBuffer = source; // Assumed to be Buffer
  }

  const parsed = await pdf(dataBuffer);
  return parsed.text;
};

// @desc    Compare resume text with job details using Gemini API JSON Mode
export const analyzeResume = async (resumeText, job) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not defined");
  }

  const jobTitle = job.title;
  const jobDescription = job.description || "No job description provided.";
  const requiredSkills =
    job.requiredSkills && job.requiredSkills.length > 0
      ? job.requiredSkills
      : [];

  const prompt = `You are an expert technical recruiter and ATS evaluator.

Your task is to compare a candidate's resume with the provided job description.

Evaluate the candidate objectively.

Job Title: ${jobTitle}

Job Description:
${jobDescription}

${requiredSkills.length > 0 ? `Required Skills:\n${requiredSkills.join(", ")}` : ""}

Resume:
${resumeText}

Instructions:
- Compare the resume against the job requirements.
- Identify matching skills.
- Identify missing skills.
- Evaluate relevant experience.
- Evaluate education.
- Evaluate projects.
- Give a match score from 0 to 100 based on relevance.
- Do not invent information that is not present in the resume.
- Return ONLY valid JSON with no markdown, no backticks, no explanations.

Return this exact JSON structure:
{
  "matchScore": 0,
  "matchingSkills": [],
  "missingSkills": [],
  "strengths": [],
  "weaknesses": [],
  "experience": "",
  "education": "",
  "projects": "",
  "summary": "",
  "recommendation": ""
}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: prompt,
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
    },
  };

  const response = await axios.post(url, payload, {
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.data || !response.data.candidates || response.data.candidates.length === 0) {
    throw new Error("Invalid response received from Gemini API — no candidates returned");
  }

  const rawText = response.data.candidates[0].content.parts[0].text;
  const parsedData = JSON.parse(rawText.trim());

  // Basic validation on response keys
  if (typeof parsedData.matchScore !== "number") {
    parsedData.matchScore = parseInt(parsedData.matchScore) || 0;
  }

  return parsedData;
};

// @desc    Apply thresholds and save AI analysis to Application document
export const saveAnalysis = async (applicationId, analysisResult) => {
  const matchScore = Number(analysisResult.matchScore);
  let status = "Review";

  if (matchScore >= 85) {
    status = "Shortlisted";
  } else if (matchScore < 70) {
    status = "Rejected";
  }

  const updatedApplication = await Application.findByIdAndUpdate(
    applicationId,
    {
      matchScore: `${matchScore}%`,
      status,
      analysis: analysisResult,
      analysisDate: new Date(),
    },
    { new: true }
  );

  return updatedApplication;
};

// @desc    Orchestrates async background screening and cleans up files
export const runBackgroundScreening = async (applicationId, filePath, job) => {
  console.log(`Starting background AI resume screening for application: ${applicationId}`);
  try {
    // 1. Extract text from PDF
    const resumeText = await extractResumeText(filePath);

    // 2. Analyze using Gemini API
    const analysisResult = await analyzeResume(resumeText, job);

    // 3. Save analysis and update status in DB
    await saveAnalysis(applicationId, analysisResult);

    console.log(`Background AI screening successfully completed for application: ${applicationId}`);
  } catch (error) {
    const geminiMsg = error?.response?.data?.error?.message || error.message;
    const geminiStatus = error?.response?.status || "N/A";
    console.error(`Background AI screening failed for application ${applicationId}:`);
    console.error(`  Status: ${geminiStatus} | Error: ${geminiMsg}`);

    // Update status to Analysis Failed
    await Application.findByIdAndUpdate(applicationId, {
      status: "Analysis Failed",
      matchScore: "Failed",
    });
  } finally {
    // Delete local temporary file in both success and failure cases
    if (filePath && !filePath.startsWith("http") && fs.existsSync(filePath)) {
      fs.unlink(filePath, (unlinkErr) => {
        if (unlinkErr) console.error("Error deleting temp file:", unlinkErr);
      });
    }
  }
};
