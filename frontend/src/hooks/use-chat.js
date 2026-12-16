import { useCallback, useState } from 'react';
import api from '../services/api'; // Adjust to your configured Axios instance

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Welcome to **RegattaFlow**! Ask me about standings, stages, port distances, seasons, crews, or qualification rules.',
  timestamp: new Date().toISOString(),
};

const MAX_HISTORY_ITEMS = 20;

export function useChat() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(
    async (rawText) => {
      const trimmed = String(rawText ?? '').trim();
      if (!trimmed || isThinking) return;

      setError(null);

      const userMsg = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: new Date().toISOString(),
      };

      // Build history payload matching chatRequestSchema (exclude initial welcome if desired, or keep valid turns)
      const historyPayload = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-MAX_HISTORY_ITEMS)
        .map(({ role, text }) => ({ role, text }));

      setMessages((prev) => [...prev, userMsg]);
      setIsThinking(true);

      try {
        const response = await api.post('/api/chat', {
          message: trimmed,
          history: historyPayload,
        });

        const replyText =
          response?.data?.data?.reply ??
          response?.data?.reply ??
          'No response received from RegattaFlow assistant.';

        const assistantMsg = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: replyText,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        const apiError =
          err?.response?.data?.details?.[0] ||
          err?.response?.data?.message ||
          'Unable to reach the RegattaFlow assistant right now.';

        setError(apiError);
      } finally {
        setIsThinking(false);
      }
    },
    [isThinking, messages]
  );

  const clearChat = useCallback(() => {
    setMessages([
      {
        ...INITIAL_MESSAGE,
        timestamp: new Date().toISOString(),
      },
    ]);
    setError(null);
  }, []);

  return {
    messages,
    isThinking,
    error,
    sendMessage,
    clearChat,
  };
}
