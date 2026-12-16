import * as yup from 'yup';

export const chatRequestSchema = yup.object({
   message: yup
      .string()
      .trim()
      .min(1, 'Message cannot be empty.')
      .max(1000, 'Message is too long.')
      .required('Message is required.'),
   history: yup
      .array()
      .of(
         yup.object({
            role: yup.string().oneOf(['user', 'assistant']).required(),
            text: yup.string().max(4000).required(),
         })
      )
      .max(20, 'Conversation history cannot exceed 20 messages.')
      .default([]),
});
