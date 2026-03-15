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
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="max-w-2xl text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <span className="text-white font-bold text-3xl">C</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Welcome to CrawlLama
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              Your AI-powered OSINT assistant. Start a conversation by asking
              me to investigate, search, or analyze information.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  🔍 Investigate
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Search and analyze information across multiple sources
                </p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  📊 Track
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Store and recall OSINT data in your memory
                </p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  🌐 Monitor
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Track system health and performance
                </p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  ⚙️ Configure
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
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
          <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
            <p>Start the conversation by sending a message...</p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 p-4">
                <div className="animate-spin">
                  <Scroll className="w-5 h-5" />
                </div>
                <span>CrawlLama is thinking...</span>
              </div>
            )}
            {error && (
              <div className="bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg">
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
            p-2 bg-white dark:bg-gray-800
            border border-gray-300 dark:border-gray-600
            rounded-full shadow-lg
            hover:bg-gray-50 dark:hover:bg-gray-700
            transition-colors
            opacity-0 hover:opacity-100
          "
          aria-label="Scroll to bottom"
        >
          <Scroll className="w-5 h-5 text-gray-600 dark:text-gray-400" />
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
