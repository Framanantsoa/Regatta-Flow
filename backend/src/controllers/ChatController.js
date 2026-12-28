import chatService from '../services/ChatService.js';
import { ApiController } from './ApiController.js';
import { chatRequestSchema } from '../validators/chatSchema.js';

export class ChatController extends ApiController 
{
   /**
   * POST /api/chat
   */
   async sendMessage(req, res) {
      const { message, history } = await this.parse(chatRequestSchema, req.body, {
         stripUnknown: true,
      });

      const result = await chatService.reply({ message, history });
      return this.ok(res, result, 'Chat response generated successfully');
   }
}

export default new ChatController();
