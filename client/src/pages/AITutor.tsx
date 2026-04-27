import React from 'react';
import { ChatBox } from '@/components/AIChatBox/ChatBox';
import { useAuth } from '@/_core/hooks/useAuth';

export default function AITutorPage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>请先登录</p>
      </div>
    );
  }

  // 从 URL 或其他来源获取 courseId
  const courseId = 1; // 示例值

  return (
    <div className="h-screen flex flex-col">
      <div className="bg-background border-b p-4">
        <h1 className="text-2xl font-bold">AI 助教</h1>
        <p className="text-muted-foreground">与 AI 助教交互，获取学习帮助</p>
      </div>

      <div className="flex-1 p-4">
        <ChatBox courseId={courseId} position="full-screen" />
      </div>
    </div>
  );
}
