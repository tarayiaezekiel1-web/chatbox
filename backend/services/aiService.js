import OpenAI from 'openai';
import { env } from '../config/env.js';
import AppError from '../utils/AppError.js';

const SYSTEM_PROMPT =
  'You are Mini AI, a helpful, accurate and concise assistant. ' +
  'Answer clearly, ask a short clarifying question when a request is ambiguous, ' +
  'and say so honestly when you are unsure. Use plain text; use code blocks only for code.';

// Only the most recent messages are sent, to keep requests small and cheap.
const MAX_CONTEXT_MESSAGES = 20;

let client = null;

function getClient() {
  if (!env.openaiApiKey) {
    throw new AppError(
      'OPENAI_API_KEY is not configured. Add it to backend/.env and restart the server.',
      500,
      'CONFIG_ERROR'
    );
  }
  client ??= new OpenAI({ apiKey: env.openaiApiKey });
  return client;
}

function mapOpenAIError(err) {
  if (err instanceof OpenAI.APIConnectionError) {
    return new AppError('Could not reach the OpenAI API. Check your internet connection.', 503, 'AI_UNREACHABLE');
  }
  switch (err?.status) {
    case 401:
      return new AppError('OpenAI rejected the API key. Check OPENAI_API_KEY in backend/.env.', 502, 'AI_AUTH_ERROR');
    case 404:
      return new AppError(`The model "${env.openaiModel}" was not found. Check OPENAI_MODEL.`, 502, 'AI_MODEL_ERROR');
    case 429:
      return new AppError('OpenAI rate limit or quota reached. Check your usage and billing, then retry.', 429, 'AI_RATE_LIMIT');
    default:
      return new AppError('The AI service returned an error. Please try again.', 502, 'AI_ERROR');
  }
}

/**
 * history: [{ role: 'user' | 'assistant', content: string }, ...] ending with the new user message.
 * Returns the assistant reply as a string.
 */
export async function generateReply(history) {
  const openai = getClient();
  const context = history.slice(-MAX_CONTEXT_MESSAGES).map(({ role, content }) => ({ role, content }));

  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: env.openaiModel,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...context],
    });
  } catch (err) {
    console.error('OpenAI error:', err?.status, err?.message);
    throw mapOpenAIError(err);
  }

  const text = completion.choices?.[0]?.message?.content?.trim();
  if (!text) throw new AppError('The AI returned an empty response. Please try again.', 502, 'AI_EMPTY_RESPONSE');
  return text;
}
