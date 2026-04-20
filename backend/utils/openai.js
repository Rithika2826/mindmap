const OpenAI = require('openai');

let client = null;

function getOpenAIClient() {
  if (!client) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set in environment variables');
    }
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

/**
 * Call the OpenAI chat completion API
 * @param {string} systemPrompt
 * @param {string} userPrompt
 * @param {object} options
 * @returns {Promise<string>} - raw text response
 */
async function chatCompletion(systemPrompt, userPrompt, options = {}) {
  const openai = getOpenAIClient();
  const model = options.model || 'gpt-3.5-turbo';
  const temperature = options.temperature ?? 0.7;
  const maxTokens = options.maxTokens || 2000;

  const response = await openai.chat.completions.create({
    model,
    temperature,
    max_tokens: maxTokens,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });

  return response.choices[0]?.message?.content || '';
}

module.exports = { chatCompletion };
