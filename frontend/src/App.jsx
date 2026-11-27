import { useState } from "react";
import "./App.css";

function App() {
  const [image, setImage] = useState(null);
  const [question, setQuestion] = useState("");
  const [marks, setMarks] = useState("");
  const [message, setMessage] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);

  const uploadImage = async () => {
    setMessage("");
    setExtractedText("");
    setEvaluation(null);

    if (!question.trim()) {
      setMessage("Please enter the question.");
      return;
    }

    if (!marks || Number(marks) <= 0) {
      setMessage("Please enter valid maximum marks.");
      return;
    }

    if (!image) {
      setMessage("Please upload an answer image.");
      return;
    }

    const formData = new FormData();

    formData.append("answer", image);
    formData.append("question", question.trim());
    formData.append("marks", marks);

    try {
      setLoading(true);
      setMessage("Analyzing your answer...");

      const response = await fetch("http://localhost:5000/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Something went wrong."
        );
      }

      setMessage("Analysis completed successfully!");
      setExtractedText(data.extractedText || "");
      setEvaluation(data.evaluation || null);
    } catch (error) {
      console.error("UPLOAD ERROR:", error);
      setMessage(error.message || "Unable to evaluate the answer.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (event) => {
    const selectedImage = event.target.files[0];

    if (selectedImage) {
      setImage(selectedImage);
      setMessage("");
      setExtractedText("");
      setEvaluation(null);
    }
  };

  return (
    <div className="app">

      <header className="header">
        <div className="brand">
          <div className="brand-icon">A</div>

          <div>
            <div className="logo">
              Answer<span>IQ</span>
            </div>

            <div className="brand-subtitle">
              AI Exam Evaluation
            </div>
          </div>
        </div>

        <div className="header-badge">
          <span className="online-dot"></span>
          AI Powered
        </div>
      </header>

      <main className="container">

        <section className="hero">

          <div className="hero-badge">
            ✦ Smart Answer Analysis
          </div>

          <h1>
            Know how well you
            <span> answered.</span>
          </h1>

          <p>
            Upload your handwritten exam answer and get AI-powered
            evaluation, marks and personalized feedback in seconds.
          </p>

        </section>

        <section className="input-card">

          <div className="section-heading">
            <div>
              <span className="step-number">01</span>
              <h2>Answer Details</h2>
            </div>

            <span className="required-text">
              All fields required
            </span>
          </div>

          <div className="input-group">

            <label>
              Exam Question
            </label>

            <input
              type="text"
              placeholder="e.g. Explain the difference between linear and non-linear data structures."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />

          </div>

          <div className="marks-row">

            <div className="input-group marks-input">
              <label>
                Maximum Marks
              </label>

              <input
                type="number"
                min="1"
                placeholder="7"
                value={marks}
                onChange={(e) => setMarks(e.target.value)}
              />
            </div>

          </div>

          <div className="input-group">

            <label>
              Handwritten Answer
            </label>

            <div className="upload-area">

              <input
                type="file"
                accept="image/*"
                id="answerImage"
                onChange={handleFileChange}
              />

              <label
                htmlFor="answerImage"
                className="upload-content"
              >
                <div className="upload-icon">
                  ↑
                </div>

                <div className="upload-title">
                  {image
                    ? "Answer sheet selected"
                    : "Upload your handwritten answer"}
                </div>

                <div className="upload-subtitle">
                  {image
                    ? image.name
                    : "Click to browse • JPG, PNG"}
                </div>
              </label>

            </div>

          </div>

          <button
            className="evaluate-btn"
            onClick={uploadImage}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Analyzing Answer...
              </>
            ) : (
              <>
                ✦ Evaluate My Answer
              </>
            )}
          </button>

          {message && (
            <div
              className={
                message.includes("successfully")
                  ? "success-message"
                  : "message"
              }
            >
              {message}
            </div>
          )}

        </section>

        {extractedText && (
          <section className="result-section">

            <div className="result-title-row">

              <div>
                <span className="result-step">
                  STEP 02
                </span>

                <h2>Answer Transcription</h2>

                <p>
                  Your handwritten answer was successfully read.
                </p>
              </div>

              <span className="verified">
                ✓ Verified
              </span>

            </div>

            <div className="transcription-box">
              {extractedText}
            </div>

          </section>
        )}

        {evaluation && (
          <section className="result-section">

            <div className="result-title-row">

              <div>
                <span className="result-step">
                  STEP 03
                </span>

                <h2>AI Evaluation</h2>

                <p>
                  Here's how your answer performed.
                </p>
              </div>

              <span className="verified">
                ✓ Complete
              </span>

            </div>

            <div className="score-card">

              <div className="score-info">
                <span className="score-small-title">
                  YOUR SCORE
                </span>

                <div className="score-value">
                  {evaluation.marksObtained}
                </div>

                <div className="score-description">
                  Based on correctness, completeness and clarity
                </div>
              </div>

              <div className="score-circle">
                <div>
                  <span>AI</span>
                  <strong>✓</strong>
                </div>
              </div>

            </div>

            <div className="evaluation-grid">

              <div className="evaluation-card">
                <div className="evaluation-icon correct-icon">
                  ✓
                </div>

                <h3>
                  Correct Concepts
                </h3>

                <p>
                  {evaluation.correctConcepts}
                </p>
              </div>

              <div className="evaluation-card">
                <div className="evaluation-icon missing-icon">
                  !
                </div>

                <h3>
                  Missing / Incorrect
                </h3>

                <p>
                  {evaluation.missingConcepts}
                </p>
              </div>

              <div className="evaluation-card">
                <div className="evaluation-icon grammar-icon">
                  Aa
                </div>

                <h3>
                  Grammar
                </h3>

                <p>
                  {evaluation.grammar}
                </p>
              </div>

              <div className="evaluation-card">
                <div className="evaluation-icon structure-icon">
                  ≡
                </div>

                <h3>
                  Structure
                </h3>

                <p>
                  {evaluation.structure}
                </p>
              </div>

            </div>

            <div className="feedback-card">

              <div className="feedback-icon">
                ✦
              </div>

              <div>
                <span>
                  PERSONALIZED FEEDBACK
                </span>

                <h3>
                  What you can improve
                </h3>

                <p>
                  {evaluation.overallFeedback}
                </p>
              </div>

            </div>

          </section>
        )}

      </main>

      <footer>
        <div className="footer-logo">
          Answer<span>IQ</span>
        </div>

        <p>
          AI-assisted exam answer evaluation
        </p>
      </footer>

    </div>
  );
}

export default App;