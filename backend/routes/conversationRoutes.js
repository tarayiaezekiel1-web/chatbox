import { Router } from 'express';
import {
  clearMessages,
  createConversation,
  deleteConversation,
  getConversation,
  listConversations,
} from '../controllers/conversationController.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();
router.param('id', validateObjectId);

router.get('/', listConversations);
router.post('/', createConversation);
router.get('/:id', getConversation);
router.delete('/:id', deleteConversation);
router.delete('/:id/messages', clearMessages);

export default router;
