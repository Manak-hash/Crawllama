import type { Message } from '@/types/api';
import { formatTimestamp } from '@/utils/format';
import { Copy, RotateCcw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';

interface ChatMessageProps {
  message: Message;
  onRetry?: () => void;
}

export function ChatMessage({ message, onRetry }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const isError = message.status === 'error';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(message.content);
  };

  return (
    <div
      className={`
        flex w-full mb-4 animate-fade-in
        ${isUser ? 'justify-end' : 'justify-start'}
      `}
    >
      <div
        className={`
          flex max-w-[80%] lg:max-w-[70%]
          ${isUser ? 'flex-row-reverse' : 'flex-row'}
          gap-3
        `}
      >
        {/* Avatar */}
        <div
          className={`
            flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center
            ${
              isUser
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }
          `}
        >
          {isUser ? (
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          ) : (
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          )}
        </div>

        {/* Message content */}
        <div
          className={`
            flex flex-col
            ${isUser ? 'items-end' : 'items-start'}
          `}
        >
          <div
            className={`
              rounded-lg px-4 py-3 max-w-full
              ${
                isUser
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700'
              }
              ${isError ? 'bg-red-100 dark:bg-red-900 border-red-400' : ''}
            `}
          >
            {isUser ? (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ className, children, ...props }: any) {
                      const match = /language-(\w+)/.exec(className || '');
                      return match ? (
                        <SyntaxHighlighter
                          style={vscDarkPlus as any}
                          language={match[1]}
                          PreTag="div"
                          {...props}
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      ) : (
                        <code
                          className={className}
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    },
                    a({ node, children, ...props }) {
                      return (
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary-600 dark:text-primary-400 hover:underline"
                          {...props}
                        >
                          {children}
                        </a>
                      );
                    },
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )}

            {isError && message.error && (
              <p className="mt-2 text-sm text-red-700 dark:text-red-300">
                Error: {message.error}
              </p>
            )}
          </div>

          {/* Metadata */}
          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
            <span>{formatTimestamp(message.timestamp)}</span>

            {!isUser && message.metadata && (
              <>
                {message.metadata.confidence && (
                  <span>• {Math.round(message.metadata.confidence * 100)}% confidence</span>
                )}
                {message.metadata.model_used && (
                  <span>• {message.metadata.model_used}</span>
                )}
              </>
            )}

            {/* Actions */}
            <div className="flex items-center gap-1 ml-2">
              <button
                onClick={copyToClipboard}
                className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                aria-label="Copy message"
              >
                <Copy className="w-3 h-3" />
              </button>

              {!isUser && isError && onRetry && (
                <button
                  onClick={onRetry}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                  aria-label="Retry message"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Sources */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mt-2 space-y-1">
              {message.sources.map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400
                    hover:text-primary-600 dark:hover:text-primary-400
                    max-w-md truncate
                  "
                >
                  <span className="flex-shrink-0">{index + 1}.</span>
                  <span className="truncate">{source.title}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
