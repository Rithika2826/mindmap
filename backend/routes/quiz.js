const express = require('express');
const router = express.Router();
const { chatCompletion } = require('../utils/groq');

router.post('/', async (req, res) => {
  try {
    const { notes } = req.body;
    if (!notes || notes.trim().length === 0) {
      return res.status(400).json({ error: 'Notes content is required' });
    }

    const systemPrompt = `You are an expert quiz creator.
You MUST respond with ONLY valid JSON — no markdown, no code fences, no explanation.
The JSON must follow this exact structure:
{
  "mcq": [
    {
      "question": "Question text?",
      "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
      "answer": "A) Option 1"
    }
  ],
  "trueFalse": [
    {
      "question": "Statement text.",
      "answer": true
    }
  ]
}
Rules:
- Generate exactly 5 MCQs and 5 True/False questions.
- MCQ options must be labeled A), B), C), D).
- The "answer" for MCQ must exactly match one of the options.
- The "answer" for True/False must be boolean true or false (not a string).
- Base all questions strictly on the provided notes.
- Output ONLY the raw JSON object, nothing else.`;

    const userPrompt = `Generate 5 MCQs and 5 true/false questions from the following notes:\n\n${notes}`;

    const rawResponse = await chatCompletion(systemPrompt, userPrompt);

    // Strip markdown code fences if present
    let cleaned = rawResponse.trim();
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

    let quizData;
    try {
      quizData = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error('JSON parse error. Raw response:', rawResponse);
      return res.status(500).json({
        error: 'Failed to parse quiz JSON from AI response',
        raw: rawResponse,
      });
    }

    if (!Array.isArray(quizData.mcq) || !Array.isArray(quizData.trueFalse)) {
      return res.status(500).json({
        error: 'Invalid quiz structure returned by AI',
        data: quizData,
      });
    }

    res.json({ quiz: quizData });
  } catch (err) {
    console.error('Quiz generation error:', err);
    res.status(500).json({ error: 'Failed to generate quiz', message: err.message });
  }
});

module.exports = router;
