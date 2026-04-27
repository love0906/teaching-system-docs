import React, { useEffect } from 'react';
import { useChat } from './hooks/useChat';
import { useChatStore } from './store/chatStore';
import { MessageList } from './components/MessageList';
import { MessageInput } from './components/MessageInput';
import { ChatHeader } from './components/ChatHeader';
import { ChatFooter } from './components/ChatFooter';
import { Conversation } from './types';
import { trpc } from '@/lib/trpc';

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
  const sendMessageMutation = trpc.aiTutor.sendMessage.useMutation();
  const createConversationMutation = trpc.aiTutor.createConversation.useMutation();
  const getConversationQuery = trpc.aiTutor.getConversation.useQuery(
    { conversationId: store.currentConversationId || '' },
    { enabled: !!store.currentConversationId }
  );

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
      createConversationMutation.mutate(
        { courseId },
        {
          onSuccess: (data) => {
            store.setCurrentConversation(data.conversationId);
          },
        }
      );
    }
  }, [conversationId, courseId, store, createConversationMutation]);

  // 处理发送消息
  const handleSendMessage = (content: string) => {
    if (!store.currentConversationId) return;

    sendMessageMutation.mutate(
      {
        conversationId: store.currentConversationId,
        courseId,
        message: content,
      },
      {
        onSuccess: (data) => {
          // 消息已发送，UI 会自动更新
          setInputValue('');
        },
        onError: (error) => {
          store.setError(error.message);
        },
      }
    );
  };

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

      <MessageList messages={messages} isLoading={sendMessageMutation.isPending} />

      <MessageInput
        onSend={handleSendMessage}
        isLoading={sendMessageMutation.isPending}
      />

      <ChatFooter />
    </div>
  );
}
