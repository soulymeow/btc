const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_FILE = path.join(__dirname, "submissions.json");

app.use(express.json({ limit: "20kb" }));

// Allow your GitHub Pages website to communicate with this server
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

// Create submissions file if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, "[]", "utf8");
}

// Receive answers
app.post("/send-answers", (req, res) => {
  try {
    const { name, appearance, btc, breb, personality } = req.body;

    const answers = { name, appearance, btc, breb, personality };

    if (
      Object.values(answers).some(
        answer =>
          typeof answer !== "string" ||
          !answer.trim() ||
          answer.length > 5000
      )
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid or missing answers."
      });
    }

    const submissions = JSON.parse(
      fs.readFileSync(DATA_FILE, "utf8")
    );

    const submission = {
      id: Date.now(),
      submittedAt: new Date().toISOString(),
      ...answers
    };

    submissions.push(submission);

    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(submissions, null, 2),
      "utf8"
    );

    console.log("NEW FORM SUBMISSION:", submission);

    res.json({
      success: true,
      message: "Answers saved successfully."
    });

  } catch (error) {
    console.error("Submission error:", error);

    res.status(500).json({
      success: false,
      error: "Could not save answers."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("FORM 09 SERVER RUNNING");
  console.log(`Port: ${PORT}`);
});