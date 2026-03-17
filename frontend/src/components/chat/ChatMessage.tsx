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
        flex w-full mb-4 sm:mb-6 animate-fade-in
        ${isUser ? 'justify-end' : 'justify-start'}
      `}
    >
      <div
        className={`
          flex max-w-[95%] xs:max-w-[90%] sm:max-w-[85%] md:max-w-[80%] lg:max-w-[75%] xl:max-w-[70%]
          ${isUser ? 'flex-row-reverse' : 'flex-row'}
          gap-2 sm:gap-3
        `}
      >
        {/* Avatar - Hide on very small screens */}
        <div
          className={`
            flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center border
            transition-all duration-200
            hidden xs:flex
            ${
              isUser
                ? 'bg-primary-100 dark:bg-primary-900/30 border-primary-300 dark:border-primary-500 text-primary-700 dark:text-primary-400'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300'
            }
          `}
        >
          {isUser ? (
            <svg
              className="w-4 h-4 sm:w-6 sm:h-6"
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
              className="w-4 h-4 sm:w-6 sm:h-6"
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
            flex-1 min-w-0
          `}
        >
          <div
            className={`
              rounded-lg px-3 sm:px-4 md:px-5 py-2 sm:py-3 md:py-4 max-w-full backdrop-blur-sm border transition-all duration-200 shadow-soft
              ${
                isUser
                  ? 'bg-primary-600 border-primary-500 text-white'
                  : isError
                  ? 'bg-danger-100 dark:bg-danger-900/30 border-danger-400 dark:border-danger-500/50 text-slate-900 dark:text-danger-200'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100'
              }
            `}
          >
            {isUser ? (
              <p className="whitespace-pre-wrap break-overscroll text-sm sm:text-base">
                {message.content}
              </p>
            ) : (
              <div className="prose prose-xs sm:prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ className, children, ...props }: any) {
                      const match = /language-(\w+)/.exec(className || '');
                      return match ? (
                        <div className="relative group my-2 sm:my-4">
                          <div className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => navigator.clipboard.writeText(String(children))}
                              className="px-1.5 sm:px-2 py-0.5 sm:py-1 text-[10px] sm:text-xs font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700 hover:border-slate-400 dark:hover:border-slate-500"
                            >
                              COPY
                            </button>
                          </div>
                          <SyntaxHighlighter
                            style={vscDarkPlus as any}
                            language={match[1]}
                            PreTag="div"
                            className="rounded-lg border border-slate-300 dark:border-slate-600 text-[10px] sm:text-xs"
                            {...props}
                          >
                            {String(children).replace(/\n$/, '')}
                          </SyntaxHighlighter>
                        </div>
                      ) : (
                        <code
                          className={`
                            px-1 sm:px-1.5 py-0.5 rounded text-[10px] sm:text-sm font-mono
                            bg-slate-100 dark:bg-slate-800
                            text-slate-800 dark:text-slate-200
                            border border-slate-300 dark:border-slate-600
                            break-all
                          `}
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
                          className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors duration-200 border-b border-primary-400/50 hover:border-primary-500"
                          {...props}
                        >
                          {children}
                        </a>
                      );
                    },
                    p({ children }) {
                      return <p className="mb-1.5 sm:mb-2 last:mb-0 leading-relaxed text-sm sm:text-base text-slate-700 dark:text-slate-300">{children}</p>;
                    },
                    ul({ children }) {
                      return <ul className="list-disc list-inside mb-1.5 sm:mb-2 space-y-0.5 sm:space-y-1 text-sm sm:text-base text-slate-700 dark:text-slate-300">{children}</ul>;
                    },
                    ol({ children }) {
                      return <ol className="list-decimal list-inside mb-1.5 sm:mb-2 space-y-0.5 sm:space-y-1 text-sm sm:text-base text-slate-700 dark:text-slate-300">{children}</ol>;
                    },
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )}

            {isError && message.error && (
              <p className="mt-2 sm:mt-3 text-xs sm:text-sm font-mono text-danger-700 dark:text-danger-300 border-t border-danger-400 dark:border-danger-500/50 pt-2 sm:pt-3">
                <span className="opacity-70">&gt; ERROR:</span> {message.error}
              </p>
            )}
          </div>

          {/* Metadata */}
          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3 mt-1.5 sm:mt-2 text-[10px] sm:text-xs font-mono text-slate-500 dark:text-slate-400 flex-wrap">
            <span className="opacity-70">{formatTimestamp(message.timestamp)}</span>

            {!isUser && message.metadata && (
              <>
                {message.metadata.confidence && (
                  <span className={`
                    px-1.5 sm:px-2 py-0.5 rounded border
                    ${
                      message.metadata.confidence >= 0.8
                        ? 'text-success-700 dark:text-success-400 border-success-500 bg-success-50 dark:bg-success-900/20'
                        : 'text-warning-600 dark:text-warning-400 border-warning-500 bg-warning-50 dark:bg-warning-900/20'
                    }
                  `}>
                    {Math.round(message.metadata.confidence * 100)}% CONF
                  </span>
                )}
                {message.metadata.model_used && (
                  <span className="text-accent-600 dark:text-accent-400 truncate max-w-[100px] sm:max-w-[150px]">{message.metadata.model_used}</span>
                )}
              </>
            )}

            {/* Actions */}
            <div className="flex items-center gap-0.5 sm:gap-1 ml-auto">
              <button
                onClick={copyToClipboard}
                className="p-1 sm:p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded transition-all duration-200 border border-transparent hover:border-slate-400 dark:hover:border-slate-600 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                aria-label="Copy message"
              >
                <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>

              {!isUser && isError && onRetry && (
                <button
                  onClick={onRetry}
                  className="p-1 sm:p-1.5 hover:bg-danger-100 dark:hover:bg-danger-900/20 rounded transition-all duration-200 border border-transparent hover:border-danger-400 dark:hover:border-danger-500/50 text-danger-600 dark:text-danger-400/70 hover:text-danger-800 dark:hover:text-danger-300"
                  aria-label="Retry message"
                >
                  <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Sources - Responsive layout */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mt-2 sm:mt-3 space-y-1 sm:space-y-1.5">
              <div className="text-[10px] sm:text-xs font-mono text-slate-500 dark:text-slate-400 mb-1.5 sm:mb-2 opacity-70">
                ━━━ SOURCES
              </div>
              {message.sources.map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    flex items-center gap-1.5 sm:gap-2 md:gap-3 text-[10px] sm:text-xs font-mono text-slate-700 dark:text-slate-300
                    hover:text-primary-600 dark:hover:text-primary-400 hover:bg-slate-50 dark:hover:bg-slate-800
                    max-w-full truncate px-2 sm:px-3 py-1.5 sm:py-2 rounded
                    border border-slate-300 dark:border-slate-700 hover:border-primary-400 dark:hover:border-primary-500
                    transition-all duration-200
                  "
                >
                  <span className="text-primary-600 dark:text-primary-400/70 flex-shrink-0">[{index + 1}]</span>
                  <span className="truncate flex-1 min-w-0">{source.title}</span>
                  <span className="opacity-50 flex-shrink-0">→</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
