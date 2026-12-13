
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const DATA_FILE = path.join(__dirname, "submissions.json");

app.use(express.json({ limit: "20kb" }));

app.use(
  express.static(path.join(__dirname, "public"), {
    dotfiles: "deny"
  })
);

// Create submissions.json automatically
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, "[]", "utf8");
}

// Receive form submissions
app.post("/send-answers", (req, res) => {
  try {
    const {
      name,
      appearance,
      btc,
      breb,
      personality
    } = req.body;

    const answers = {
      name,
      appearance,
      btc,
      breb,
      personality
    };

    // Validate all answers
    if (
      Object.values(answers).some(
        answer =>
          typeof answer !== "string" ||
          answer.trim().length === 0 ||
          answer.length > 5000
      )
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid or missing answers."
      });
    }

    // Read existing submissions
    const submissions = JSON.parse(
      fs.readFileSync(DATA_FILE, "utf8")
    );

    // Create a new record
    const submission = {
      id: submissions.length + 1,
      submittedAt: new Date().toISOString(),
      ...answers
    };

    // Save it
    submissions.push(submission);

    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(submissions, null, 2),
      "utf8"
    );

    // Display answers in VS Code terminal
    console.log("\n================================");
    console.log("       NEW FORM SUBMISSION");
    console.log("================================");
    console.log("Name:", name);
    console.log("Appearance:", appearance);
    console.log("BTC:", btc);
    console.log("Breb:", breb);
    console.log("Personality:", personality);
    console.log("================================\n");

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

// Start server
app.listen(PORT, () => {
  console.log("--------------------------------");
  console.log("       FORM 09 SERVER");
  console.log("--------------------------------");
  console.log(`Website: http://localhost:${PORT}/btc.html`);
  console.log("Waiting for submissions...");
});
