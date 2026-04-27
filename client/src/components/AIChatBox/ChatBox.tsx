import React, { useEffect, useState } from 'react';
import { useChat } from './hooks/useChat';
import { useChatStore } from './store/chatStore';
import { MessageList } from './components/MessageList';
import { MessageInput } from './components/MessageInput';
import { ChatHeader } from './components/ChatHeader';
import { ChatFooter } from './components/ChatFooter';
import { RecommendationPush } from './components/RecommendationPush';
import { Conversation } from './types';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';

interface ChatBoxProps {
  courseId: number;
  conversationId?: string;
  onClose?: () => void;
  position?: 'bottom-right' | 'full-screen';
  theme?: 'light' | 'dark';
  enableRecommendations?: boolean;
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

  const { user } = useAuth();
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [recommendedResources, setRecommendedResources] = useState<any[]>([]);
  const recommendationsQuery = trpc.aiRecommendations.analyzeAndRecommend.useQuery(
    { studentId: user?.id || 0, courseId, limit: 5 },
    { enabled: false }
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

  // 处理推送推荐
  const handlePushRecommendations = async () => {
    if (!user?.id) return;
    try {
      const result = await recommendationsQuery.refetch();
      if (result.data) {
        setRecommendedResources(result.data.recommendations);
        setShowRecommendations(true);
      }
    } catch (error) {
      console.error('Failed to get recommendations:', error);
    }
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

      {showRecommendations && recommendedResources.length > 0 && (
        <div className="p-4 bg-blue-50 border-t border-blue-200 max-h-96 overflow-y-auto">
          <RecommendationPush
            resources={recommendedResources}
            onFeedback={(resourceId, feedback) => {
              console.log(`Feedback for ${resourceId}: ${feedback}`);
            }}
            onResourceClick={(resource) => {
              console.log('Clicked resource:', resource);
            }}
          />
        </div>
      )}

      <ChatFooter onToggleRecommendations={handlePushRecommendations} />
    </div>
  );
}
