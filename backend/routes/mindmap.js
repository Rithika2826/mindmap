const express = require('express');
const router = express.Router();
const { chatCompletion } = require('../utils/groq');

router.post('/', async (req, res) => {
  try {
    const { notes } = req.body;
    if (!notes || notes.trim().length === 0) {
      return res.status(400).json({ error: 'Notes content is required' });
    }

    const systemPrompt = `You are an expert at organizing information into structured mind maps.
You MUST respond with ONLY valid JSON — no markdown, no code fences, no explanation.
The JSON must follow this exact structure:
{
  "title": "Main Topic",
  "children": [
    {
      "title": "Subtopic",
      "children": [
        { "title": "Point 1" },
        { "title": "Point 2" }
      ]
    }
  ]
}
Rules:
- Root object has "title" and "children" keys only.
- Each child may have its own "children" array (up to 3 levels deep).
- Keep titles concise — under 8 words.
- Capture all key concepts from the notes.
- Output ONLY the raw JSON object, nothing else.`;

    const userPrompt = `Convert the following notes into a clean hierarchical JSON mind map:\n\n${notes}`;

    const rawResponse = await chatCompletion(systemPrompt, userPrompt);

    // Strip markdown code fences if present
    let cleaned = rawResponse.trim();
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

    let mindMapData;
    try {
      mindMapData = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error('JSON parse error. Raw response:', rawResponse);
      return res.status(500).json({
        error: 'Failed to parse mind map JSON from AI response',
        raw: rawResponse,
      });
    }

    if (!mindMapData.title || !Array.isArray(mindMapData.children)) {
      return res.status(500).json({
        error: 'Invalid mind map structure returned by AI',
        data: mindMapData,
      });
    }

    res.json({ mindMap: mindMapData });
  } catch (err) {
    console.error('Mind map generation error:', err);
    res.status(500).json({ error: 'Failed to generate mind map', message: err.message });
  }
});

module.exports = router;
