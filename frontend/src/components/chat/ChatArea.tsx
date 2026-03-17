import { useEffect, useRef } from 'react';
import { Scroll } from 'lucide-react';
import { ChatMessage } from './ChatMessage';
import { MessageComposer } from './MessageComposer';
import { useChat } from '@/hooks/useChat';

export function ChatArea() {
  const { messages, activeConversation, sendQuery, isLoading, error } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (message: string) => {
    sendQuery(message).catch(() => {
      // Error is handled in the store
    });
  };

  if (!activeConversation && messages.length === 0) {
    return (
      <div className="flex flex-col h-full">
        {/* Welcome screen */}
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8">
          <div className="max-w-full sm:max-w-2xl text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <span className="text-white font-bold text-2xl sm:text-3xl">C</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4">
              Welcome to CrawlLama
            </h2>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 mb-6 sm:mb-8 px-2">
              Your AI-powered OSINT assistant. Start a conversation by asking
              me to investigate, search, or analyze information.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-left">
              <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2 text-sm sm:text-base">
                  🔍 Investigate
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Search and analyze information across multiple sources
                </p>
              </div>
              <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2 text-sm sm:text-base">
                  📊 Track
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Store and recall OSINT data in your memory
                </p>
              </div>
              <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2 text-sm sm:text-base">
                  🌐 Monitor
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Track system health and performance
                </p>
              </div>
              <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2 text-sm sm:text-base">
                  ⚙️ Configure
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Customize settings and behavior
                </p>
              </div>
            </div>
          </div>
        </div>

        <MessageComposer
          onSend={handleSendMessage}
          isLoading={isLoading}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div ref={containerRef} className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400">
            <p>Start the conversation by sending a message...</p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 p-4">
                <div className="animate-spin">
                  <Scroll className="w-5 h-5" />
                </div>
                <span>CrawlLama is thinking...</span>
              </div>
            )}
            {error && (
              <div className="bg-danger-100 dark:bg-danger-900/30 border border-danger-400 dark:border-danger-500/50 text-slate-900 dark:text-danger-200 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Scroll to bottom button */}
      {containerRef.current && (
        <button
          onClick={scrollToBottom}
          className="
            absolute bottom-24 right-8
            p-2 bg-white dark:bg-slate-800
            border border-slate-300 dark:border-slate-600
            rounded-full shadow-lg
            hover:bg-slate-50 dark:hover:bg-slate-700
            transition-colors
            opacity-0 hover:opacity-100
          "
          aria-label="Scroll to bottom"
        >
          <Scroll className="w-5 h-5 text-slate-600 dark:text-slate-400" />
        </button>
      )}

      {/* Message composer */}
      <MessageComposer
        onSend={handleSendMessage}
        isLoading={isLoading}
      />
    </div>
  );
}
