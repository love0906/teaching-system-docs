import { useCallback } from 'react';
import { useChatStore } from '../store/chatStore';
import { Message } from '../types';

export function useChat(courseId: number) {
  const store = useChatStore();

  const handleSendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || !store.currentConversationId) return;

      // 1. 创建用户消息
      const userMessage: Message = {
        id: `msg_${Date.now()}`,
        conversationId: store.currentConversationId,
        role: 'user',
        content,
        timestamp: new Date(),
      };

      store.addMessage(userMessage);
      store.setInputValue('');
      store.setLoading(true);

      try {
        // 2. 创建 AI 消息占位符
        const aiMessage: Message = {
          id: `msg_${Date.now() + 1}`,
          conversationId: store.currentConversationId,
          role: 'assistant',
          content: '',
          timestamp: new Date(),
          isStreaming: true,
        };

        store.addMessage(aiMessage);

        // 3. 模拟 API 调用和流式响应
        // 在实际实现中，这里应该调用真实的 tRPC API
        await simulateAIResponse(aiMessage.id);
      } catch (error) {
        store.setError((error as Error).message);
      } finally {
        store.setLoading(false);
      }
    },
    [store, courseId]
  );

  return {
    messages: store.messages,
    isLoading: store.isLoading,
    error: store.error,
    inputValue: store.inputValue,
    sendMessage: handleSendMessage,
    setInputValue: store.setInputValue,
    currentConversationId: store.currentConversationId,
    setCurrentConversation: store.setCurrentConversation,
  };
}

// 模拟 AI 响应
async function simulateAIResponse(messageId: string) {
  const store = useChatStore.getState();
  const responses = [
    '这是一个很好的问题。',
    '让我为您详细解释一下。',
    '根据我的知识库，',
    '这个概念很重要，',
  ];

  const response = responses[Math.floor(Math.random() * responses.length)];

  // 模拟流式响应
  for (let i = 0; i < response.length; i++) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    const currentContent = response.substring(0, i + 1);
    store.updateMessage(messageId, {
      content: currentContent,
    });
  }

  store.updateMessage(messageId, {
    isStreaming: false,
  });
}
