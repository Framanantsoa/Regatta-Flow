import { Router } from 'express';
import chatController from '../controllers/ChatController.js';

const chatRouter = Router();

chatRouter.post('/', (req, res, next) => chatController.sendMessage(req, res, next));

export default chatRouter;
