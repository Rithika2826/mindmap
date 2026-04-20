const { GoogleGenerativeAI } = require('@google/generative-ai');

let client = null;

function getClient() {
  if (!client) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not set in environment variables');
    }
    client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return client;
}

/**
 * Call Gemini and return the text response
 * @param {string} prompt - full prompt to send
 * @param {object} options
 * @returns {Promise<string>}
 */
async function generate(prompt, options = {}) {
  const genAI = getClient();
  const modelName = options.model || 'gemini-1.5-flash';
  const model = genAI.getGenerativeModel({ model: modelName });

  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
}

module.exports = { generate };
