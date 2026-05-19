import OpenAI from "openai";

let client;

const getClient = () => {
  if (!client) {
    if (!process.env.OPENAI_API_KEY) {
      const error = new Error("openai_api_key_missing");
      error.statusCode = 500;
      throw error;
    }

    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  return client;
};

const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

/**
 * Simple wrapper around OpenAI chat completions.
 */
export const generateText = async (systemPrompt, userPrompt) => {
  const response = await getClient().chat.completions.create({
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.7,
  });

  return response.choices[0].message.content.trim();
};
