import React, { useEffect } from 'react';
import { useChat } from './hooks/useChat';
import { useChatStore } from './store/chatStore';
import { MessageList } from './components/MessageList';
import { MessageInput } from './components/MessageInput';
import { ChatHeader } from './components/ChatHeader';
import { ChatFooter } from './components/ChatFooter';
import { Conversation } from './types';

interface ChatBoxProps {
  courseId: number;
  conversationId?: string;
  onClose?: () => void;
  position?: 'bottom-right' | 'full-screen';
  theme?: 'light' | 'dark';
}

export function ChatBox({
  courseId,
  conversationId,
  onClose,
  position = 'bottom-right',
  theme = 'light',
}: ChatBoxProps) {
  const store = useChatStore();
  const {
    messages,
    isLoading,
    error,
    inputValue,
    sendMessage,
    setInputValue,
  } = useChat(courseId);

  // 初始化对话
  useEffect(() => {
    if (conversationId) {
      store.setCurrentConversation(conversationId);
    } else {
      // 创建新对话
      const newConversation: Conversation = {
        id: `conv_${Date.now()}`,
        courseId,
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      store.setCurrentConversation(newConversation.id);
    }
  }, [conversationId, courseId, store]);

  const positionClasses =
    position === 'bottom-right'
      ? 'fixed bottom-4 right-4 w-96 h-96'
      : 'w-full h-screen';

  const themeClasses = theme === 'dark' ? 'dark' : '';

  return (
    <div
      className={`${positionClasses} ${themeClasses} flex flex-col rounded-lg shadow-lg border bg-background`}
      role="region"
      aria-label="AI 助教聊天框"
    >
      <ChatHeader onClose={onClose} />

      {error && (
        <div className="bg-red-50 dark:bg-red-950 border-b border-red-200 dark:border-red-800 p-3">
          <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
        </div>
      )}

      <MessageList messages={messages} isLoading={isLoading} />

      <MessageInput
        onSend={sendMessage}
        isLoading={isLoading}
      />

      <ChatFooter />
    </div>
  );
}
