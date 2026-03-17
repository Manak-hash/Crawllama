import { useState } from 'react';
import { Plus, Trash2, Edit2, X, Check, MessageSquare, Download } from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { formatTimestamp, truncateText } from '@/utils/format';

function exportConversation(conversation: any) {
  const data = JSON.stringify(conversation, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `conversation-${conversation.id}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ConversationList() {
  const {
    conversations,
    activeConversationId,
    startNewConversation,
    switchConversation,
    deleteConversation,
    renameConversation,
  } = useChat();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const handleStartEditing = (id: string, title: string) => {
    setEditingId(id);
    setEditingTitle(title);
  };

  const handleSaveTitle = () => {
    if (editingId && editingTitle.trim()) {
      renameConversation(editingId, editingTitle.trim());
      setEditingId(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingTitle('');
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this conversation?')) {
      deleteConversation(id);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <button
          onClick={() => startNewConversation()}
          className="
            w-full flex items-center gap-2 px-4 py-2
            bg-primary-600 hover:bg-primary-700
            text-white rounded-lg
            transition-colors
          "
        >
          <Plus className="w-5 h-5" />
          <span>New Conversation</span>
        </button>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.length === 0 ? (
          <div className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
            <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No conversations yet</p>
            <p className="text-xs mt-1">Start a new conversation to begin</p>
          </div>
        ) : (
          conversations.map((conversation) => (
            <div
              key={conversation.id}
              className={`
                group relative p-3 rounded-lg
                ${
                  activeConversationId === conversation.id
                    ? 'bg-primary-50 dark:bg-primary-900/30 border border-primary-300 dark:border-primary-700'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                }
                transition-colors
              `}
            >
              {editingId === conversation.id ? (
                // Edit mode
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveTitle();
                      if (e.key === 'Escape') handleCancelEdit();
                    }}
                    className="
                      flex-1 px-2 py-1 text-sm
                      bg-white dark:bg-slate-800
                      border border-slate-300 dark:border-slate-600
                      rounded focus:outline-none focus:ring-2 focus:ring-primary-500
                      text-slate-900 dark:text-slate-100
                    "
                    autoFocus
                  />
                  <button
                    onClick={handleSaveTitle}
                    className="p-1 text-success-600 hover:bg-success-100 dark:hover:bg-success-900/20 rounded"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="p-1 text-danger-600 hover:bg-danger-100 dark:hover:bg-danger-900/20 rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                // View mode
                <>
                  <button
                    onClick={() => switchConversation(conversation.id)}
                    className="w-full text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3
                          className="
                            text-sm font-medium
                            text-slate-900 dark:text-slate-100
                            truncate
                          "
                        >
                          {conversation.title}
                        </h3>
                        {conversation.messages.length > 0 && (
                          <p
                            className="
                              text-xs text-slate-500 dark:text-slate-400 mt-1
                              truncate
                            "
                          >
                            {truncateText(
                              conversation.messages[
                                conversation.messages.length - 1
                              ]?.content || 'No message content',
                              50
                            )}
                          </p>
                        )}
                        <p
                          className="
                            text-xs text-slate-400 dark:text-slate-500 mt-1
                          "
                        >
                          {conversation.messages.length} message
                          {conversation.messages.length !== 1 ? 's' : ''} •{' '}
                          {formatTimestamp(conversation.updated_at)}
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Actions */}
                  <div
                    className="
                      absolute top-2 right-2
                      flex items-center gap-1
                      opacity-0 group-hover:opacity-100
                      transition-opacity
                    "
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        exportConversation(conversation);
                      }}
                      className="
                        p-1 text-slate-500 hover:text-slate-700
                        dark:hover:text-slate-300
                        hover:bg-slate-200 dark:hover:bg-slate-600 rounded
                      "
                      aria-label="Export conversation"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartEditing(conversation.id, conversation.title);
                      }}
                      className="
                        p-1 text-slate-500 hover:text-slate-700
                        dark:hover:text-slate-300
                        hover:bg-slate-200 dark:hover:bg-slate-600 rounded
                      "
                      aria-label="Rename conversation"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(conversation.id);
                      }}
                      className="
                        p-1 text-slate-500 hover:text-danger-600
                        hover:bg-danger-100 dark:hover:bg-danger-900/20 rounded
                      "
                      aria-label="Delete conversation"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
