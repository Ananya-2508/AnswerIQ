const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  })
);

app.use(express.json());

const upload = multer({
  dest: "uploads/",
});

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.get("/", (req, res) => {
  res.send("AnswerIQ Backend is running!");
});

app.get("/api/test", (req, res) => {
  res.json({
    message: "API is working!",
  });
});

app.post("/api/upload", upload.single("answer"), async (req, res) => {
  console.log("Upload request received");

  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No image uploaded",
      });
    }

    const question = req.body.question;
    const marks = req.body.marks;

    if (!question) {
      fs.unlink(req.file.path, () => {});

      return res.status(400).json({
        message: "Question is missing",
      });
    }

    if (!marks) {
      fs.unlink(req.file.path, () => {});

      return res.status(400).json({
        message: "Maximum marks are missing",
      });
    }

    console.log("Question:", question);
    console.log("Maximum Marks:", marks);
    console.log("Image:", req.file.path);

    const imageBuffer = fs.readFileSync(req.file.path);
    const base64Image = imageBuffer.toString("base64");
    const mimeType = req.file.mimetype;

    console.log("Sending image to Gemini...");

    const prompt = `
You are AnswerIQ, an AI-powered exam answer evaluation system.

The image contains a handwritten student's answer.

Your job is to:

1. Read the handwritten answer carefully.
2. Transcribe the answer accurately.
3. Evaluate the answer according to the given question.
4. Give marks based on the maximum marks.
5. Identify correct concepts.
6. Identify missing or incorrect concepts.
7. Comment on grammar.
8. Comment on answer structure.
9. Give useful overall feedback.

Question:
${question}

Maximum Marks:
${marks}

Important instructions:

- Read the handwriting carefully.
- Preserve the student's actual meaning.
- Do not invent content that is not written.
- Do not give more marks than the maximum marks.
- Give partial marks when the answer contains some correct concepts.
- Give 0 if the answer is completely irrelevant.
- Evaluate the answer based on the question.
- Do not judge handwriting quality.
- Grammar evaluation should be based on the transcribed answer.
- Keep the evaluation simple and useful for a college student.

Return the response in EXACTLY this format:

EXTRACTED ANSWER:
Write the complete transcribed handwritten answer here.

MARKS OBTAINED:
X/${marks}

CORRECT CONCEPTS:
- Concept 1
- Concept 2

MISSING OR INCORRECT CONCEPTS:
- Concept 1
- Concept 2

GRAMMAR:
Write a short comment about grammar.

STRUCTURE:
Write a short comment about the structure and organization of the answer.

OVERALL FEEDBACK:
Write a short and useful feedback for the student.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Image,
          },
        },
        {
          text: prompt,
        },
      ],
    });

    const result = response.text;

    console.log("Gemini response received.");

    console.log("--------------------------------");
    console.log(result);
    console.log("--------------------------------");

    fs.unlink(req.file.path, (error) => {
      if (error) {
        console.log(
          "Could not delete uploaded image:",
          error.message
        );
      }
    });

    const extractedAnswerMatch = result.match(
      /EXTRACTED ANSWER:\s*([\s\S]*?)(?=\nMARKS OBTAINED:)/i
    );

    const marksMatch = result.match(
      /MARKS OBTAINED:\s*([\s\S]*?)(?=\nCORRECT CONCEPTS:)/i
    );

    const correctConceptsMatch = result.match(
      /CORRECT CONCEPTS:\s*([\s\S]*?)(?=\nMISSING OR INCORRECT CONCEPTS:)/i
    );

    const missingConceptsMatch = result.match(
      /MISSING OR INCORRECT CONCEPTS:\s*([\s\S]*?)(?=\nGRAMMAR:)/i
    );

    const grammarMatch = result.match(
      /GRAMMAR:\s*([\s\S]*?)(?=\nSTRUCTURE:)/i
    );

    const structureMatch = result.match(
      /STRUCTURE:\s*([\s\S]*?)(?=\nOVERALL FEEDBACK:)/i
    );

    const feedbackMatch = result.match(
      /OVERALL FEEDBACK:\s*([\s\S]*)/i
    );

    const extractedText = extractedAnswerMatch
      ? extractedAnswerMatch[1].trim()
      : "";

    const marksObtained = marksMatch
      ? marksMatch[1].trim()
      : "";

    const correctConcepts = correctConceptsMatch
      ? correctConceptsMatch[1].trim()
      : "";

    const missingConcepts = missingConceptsMatch
      ? missingConceptsMatch[1].trim()
      : "";

    const grammar = grammarMatch
      ? grammarMatch[1].trim()
      : "";

    const structure = structureMatch
      ? structureMatch[1].trim()
      : "";

    const feedback = feedbackMatch
      ? feedbackMatch[1].trim()
      : "";

    res.status(200).json({
      message: "Answer evaluated successfully!",

      question: question,

      maximumMarks: marks,

      extractedText: extractedText,

      evaluation: {
        marksObtained: marksObtained,
        correctConcepts: correctConcepts,
        missingConcepts: missingConcepts,
        grammar: grammar,
        structure: structure,
        overallFeedback: feedback,
      },

      rawResult: result,
    });
  } catch (error) {
    console.error("SERVER ERROR:");
    console.error(error);

    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }

    res.status(500).json({
      message: "Answer evaluation failed",
      error: error.message,
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});