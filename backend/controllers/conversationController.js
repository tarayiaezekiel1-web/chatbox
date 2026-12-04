import Conversation from '../models/Conversation.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { toDetail, toSummary } from './serializers.js';

const findOrFail = async (id) => {
  const conversation = await Conversation.findById(id);
  if (!conversation) throw new AppError('Conversation not found.', 404, 'NOT_FOUND');
  return conversation;
};

// GET /api/conversations
export const listConversations = asyncHandler(async (req, res) => {
  const items = await Conversation.find().select('title createdAt updatedAt').sort({ updatedAt: -1 }).limit(100);
  res.json(items.map(toSummary));
});

// POST /api/conversations  { title?: string }
export const createConversation = asyncHandler(async (req, res) => {
  const raw = req.body?.title;
  const title = typeof raw === 'string' && raw.trim() ? raw.trim().slice(0, 120) : undefined;
  const conversation = await Conversation.create({ title });
  res.status(201).json(toDetail(conversation));
});

// GET /api/conversations/:id
export const getConversation = asyncHandler(async (req, res) => {
  res.json(toDetail(await findOrFail(req.params.id)));
});

// DELETE /api/conversations/:id
export const deleteConversation = asyncHandler(async (req, res) => {
  await findOrFail(req.params.id);
  await Conversation.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

// DELETE /api/conversations/:id/messages  (clears messages, keeps the conversation)
export const clearMessages = asyncHandler(async (req, res) => {
  const conversation = await findOrFail(req.params.id);
  conversation.messages = [];
  await conversation.save();
  res.json(toDetail(conversation));
});
