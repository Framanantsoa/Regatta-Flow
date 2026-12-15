import { useEffect, useRef, useState } from 'react';
import {
  ChatBubbleLeftRightIcon,
  XMarkIcon,
  PaperAirplaneIcon,
  ArrowPathIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import { useChat } from '../../hooks/use-chat';
import '../../assets/css/chat-widget.css';

function renderFormattedText(text) {
  // Renders inline **bold** segments safely without dangerouslySetInnerHTML
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <span key={idx}>{part}</span>;
  });
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const { messages, isThinking, error, sendMessage, clearChat } = useChat();
  const bottomRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isThinking, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draft.trim() || isThinking) return;

    const currentDraft = draft;
    setDraft('');
    await sendMessage(currentDraft);
  };

  return (
    <>
      {isOpen && (
        <section
          className="rf-chat-panel"
          aria-label="RegattaFlow Assistant"
        >
          {/* Header */}
          <header className="rf-chat-header is-flex is-align-items-center is-justify-content-space-between">
            <div className="is-flex is-align-items-center" style={{ gap: '0.55rem' }}>
              <SparklesIcon style={{ width: '1.2rem', height: '1.2rem' }} aria-hidden="true" />
              <div>
                <p className="has-text-weight-semibold is-size-6" style={{ lineHeight: 1.2 }}>
                  RegattaFlow Assistant
                </p>
                <p className="is-size-7" style={{ opacity: 0.85 }}>
                  {isThinking ? 'Analyzing database...' : 'Online • Championship Data'}
                </p>
              </div>
            </div>

            <div className="is-flex is-align-items-center" style={{ gap: '0.25rem' }}>
              <button
                type="button"
                onClick={clearChat}
                disabled={isThinking}
                title="Reset conversation"
                aria-label="Reset conversation"
                className="button is-small is-ghost has-text-white px-2"
              >
                <ArrowPathIcon style={{ width: '1rem', height: '1rem' }} />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                className="button is-small is-ghost has-text-white px-2"
              >
                <XMarkIcon style={{ width: '1.15rem', height: '1.15rem' }} />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="rf-chat-body">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`rf-chat-bubble ${
                  msg.role === 'user' ? 'is-user' : 'is-assistant'
                }`}
              >
                {renderFormattedText(msg.text)}
              </div>
            ))}

            {/* Assistant Thinking & Writing Sign */}
            {isThinking && (
              <div className="rf-thinking-box" role="status" aria-live="polite">
                <div className="rf-typing-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span>Thinking &amp; writing...</span>
              </div>
            )}

            {error && (
              <div className="notification is-danger is-light is-size-7 py-2 px-3 mb-0">
                {error}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Form */}
          <form className="rf-chat-footer" onSubmit={handleSubmit}>
            <div className="field has-addons mb-0">
              <div className="control is-expanded">
                <input
                  type="text"
                  className="input rf-chat-input"
                  placeholder="Ask about standings, stages, crews..."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  disabled={isThinking}
                  maxLength={1000}
                />
              </div>
              <div className="control">
                <button
                  type="submit"
                  className="button is-link"
                  disabled={!draft.trim() || isThinking}
                  aria-label="Send message"
                  style={{ borderRadius: '10px', marginLeft: '0.4rem' }}
                >
                  <PaperAirplaneIcon style={{ width: '1.05rem', height: '1.05rem' }} />
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="rf-chat-launcher is-flex is-align-items-center"
        style={{ gap: '0.5rem' }}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close RegattaFlow assistant' : 'Open RegattaFlow assistant'}
      >
        {isOpen ? (
          <XMarkIcon style={{ width: '1.2rem', height: '1.2rem' }} />
        ) : (
          <ChatBubbleLeftRightIcon style={{ width: '1.2rem', height: '1.2rem' }} />
        )}
        <span>{isOpen ? 'Close' : 'Ask RegattaFlow'}</span>
      </button>
    </>
  );
}
