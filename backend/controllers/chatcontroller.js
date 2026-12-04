import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import { generateReply } from '../services/aiService.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { toMessage } from './serializers.js';

const MAX_MESSAGE_LENGTH = 4000;

const makeTitle = (text) => {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > 50 ? `${clean.slice(0, 50).trim()}…` : clean;
};

// POST /api/chat  { message: string, conversationId?: string }
export const sendMessage = asyncHandler(async (req, res) => {
  const { message, conversationId } = req.body ?? {};

  if (typeof message !== 'string' || !message.trim()) {
    throw new AppError('"message" is required and must be a non-empty string.', 400, 'VALIDATION_ERROR');
  }
  const text = message.trim();
  if (text.length > MAX_MESSAGE_LENGTH) {
    throw new AppError(`"message" must be ${MAX_MESSAGE_LENGTH} characters or fewer.`, 400, 'VALIDATION_ERROR');
  }

  let conversation = null;
  if (conversationId !== undefined && conversationId !== null) {
    if (!mongoose.isValidObjectId(conversationId)) {
      throw new AppError('"conversationId" is not a valid ID.', 400, 'INVALID_ID');
    }
    conversation = await Conversation.findById(conversationId);
    if (!conversation) throw new AppError('Conversation not found.', 404, 'NOT_FOUND');
  }

  const history = [
    ...(conversation?.messages ?? []).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: text },
  ];

  // Ask the AI first. If it fails, nothing is saved, so the user can safely retry.
  const reply = await generateReply(history);

  conversation ??= new Conversation({ title: makeTitle(text) });
  conversation.messages.push({ role: 'user', content: text }, { role: 'assistant', content: reply });
  await conversation.save();

  res.json({
    conversationId: String(conversation._id),
    title: conversation.title,
    reply, // plain text, kept for simple clients
    message: toMessage(conversation.messages.at(-1)),
  });
});
