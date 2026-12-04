import mongoose from 'mongoose';
import AppError from '../utils/AppError.js';

// Used with router.param('id', validateObjectId) to reject malformed IDs early.
export default function validateObjectId(req, res, next, id) {
  if (!mongoose.isValidObjectId(id)) return next(new AppError('Invalid conversation ID.', 400, 'INVALID_ID'));
  next();
}
