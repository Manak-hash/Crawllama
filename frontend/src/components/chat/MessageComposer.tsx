import { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { OSINT_OPERATORS } from '@/utils/constants';

interface MessageComposerProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export function MessageComposer({ onSend, disabled = false, isLoading = false }: MessageComposerProps) {
  const [message, setMessage] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredOperators, setFilteredOperators] = useState(OSINT_OPERATORS);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cursorPositionRef = useRef(0);

  useEffect(() => {
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessage(value);
    cursorPositionRef.current = e.target.selectionStart;

    // Check if we should show OSINT operator suggestions
    const textBeforeCursor = value.slice(0, e.target.selectionStart);
    const lastWord = textBeforeCursor.split(/\s+/).pop() || '';

    if (lastWord.length >= 1) {
      const filtered = OSINT_OPERATORS.filter((op) =>
        op.prefix.toLowerCase().startsWith(lastWord.toLowerCase())
      );
      setFilteredOperators(filtered);
      setShowSuggestions(filtered.length > 0 && filtered.length < OSINT_OPERATORS.length);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    const trimmed = message.trim();
    if (trimmed && !disabled && !isLoading) {
      onSend(trimmed);
      setMessage('');
      setShowSuggestions(false);
    }
  };

  const insertOperator = (prefix: string) => {
    const textBeforeCursor = message.slice(0, cursorPositionRef.current);
    const textAfterCursor = message.slice(cursorPositionRef.current);
    const lastWordStart = textBeforeCursor.lastIndexOf(' ') + 1;

    const newMessage =
      message.slice(0, lastWordStart) + prefix + ' ' + textAfterCursor;

    setMessage(newMessage);
    setShowSuggestions(false);

    // Focus textarea and move cursor
    setTimeout(() => {
      textareaRef.current?.focus();
      const newPosition = lastWordStart + prefix.length + 1;
      textareaRef.current?.setSelectionRange(newPosition, newPosition);
    }, 0);
  };

  return (
    <div className="relative">
      {/* Suggestions dropdown */}
      {showSuggestions && (
        <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10 max-h-60 overflow-y-auto">
          {filteredOperators.map((op, index) => (
            <button
              key={index}
              onClick={() => insertOperator(op.prefix)}
              className="
                w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700
                flex items-center justify-between
                transition-colors
              "
            >
              <span className="font-mono text-sm text-gray-900 dark:text-gray-100">
                {op.prefix}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {op.description}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div
        className={`
          flex items-end gap-2 p-4 bg-white dark:bg-gray-800
          border-t border-gray-200 dark:border-gray-700
        `}
      >
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Type your message... (Ctrl+Enter to send)"
            disabled={disabled || isLoading}
            className="
              w-full px-4 py-3 pr-12
              bg-gray-50 dark:bg-gray-900
              border border-gray-300 dark:border-gray-600
              rounded-lg resize-none
              focus:outline-none focus:ring-2 focus:ring-primary-500
              disabled:opacity-50 disabled:cursor-not-allowed
              text-gray-900 dark:text-gray-100
              placeholder-gray-400 dark:placeholder-gray-500
              min-h-[60px] max-h-[200px]
            "
            style={{ height: 'auto' }}
            rows={1}
          />

          {/* Character count */}
          <div className="absolute bottom-2 right-2 text-xs text-gray-400">
            {message.length} / 5000
          </div>
        </div>

        {/* Send button */}
        <button
          onClick={handleSubmit}
          disabled={disabled || isLoading || !message.trim()}
          className="
            p-3 bg-primary-600 hover:bg-primary-700
            text-white rounded-lg
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-colors
            flex items-center justify-center
          "
          aria-label="Send message"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </div>
    </div>
  );
}
