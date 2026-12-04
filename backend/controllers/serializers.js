// Converts Mongoose documents into the plain JSON the frontend expects.
export const toMessage = (m) => ({
  id: String(m._id),
  role: m.role,
  content: m.content,
  createdAt: m.createdAt,
});

export const toSummary = (c) => ({
  id: String(c._id),
  title: c.title,
  createdAt: c.createdAt,
  updatedAt: c.updatedAt,
});

export const toDetail = (c) => ({ ...toSummary(c), messages: c.messages.map(toMessage) });
