import React, { useState } from 'react';
import { Message } from '../types';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AssistantMessageProps {
  message: Message;
}

export function AssistantMessage({ message }: AssistantMessageProps) {
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const handleFeedback = (isHelpful: boolean) => {
    // 提交反馈逻辑
    setFeedbackSubmitted(true);
    setTimeout(() => setFeedbackSubmitted(false), 2000);
  };

  return (
    <div className="flex justify-start">
      <div className="flex flex-col items-start gap-2 max-w-xs">
        <div className="bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg p-3 break-words">
          <p className="text-sm">{message.content}</p>
          {message.isStreaming && (
            <span className="inline-block ml-1 animate-pulse">▋</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {format(new Date(message.timestamp), 'HH:mm', { locale: zhCN })}
          </span>

          {!feedbackSubmitted && !message.isStreaming && (
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0"
                onClick={() => handleFeedback(true)}
                title="有帮助"
              >
                <ThumbsUp className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0"
                onClick={() => handleFeedback(false)}
                title="没有帮助"
              >
                <ThumbsDown className="w-4 h-4" />
              </Button>
            </div>
          )}

          {feedbackSubmitted && (
            <span className="text-xs text-green-600">感谢反馈</span>
          )}
        </div>

        {message.metadata?.sources && message.metadata.sources.length > 0 && (
          <div className="text-xs text-muted-foreground mt-2">
            <p className="font-semibold mb-1">来源:</p>
            <ul className="space-y-1">
              {message.metadata.sources.map((source) => (
                <li key={source.id} className="truncate">
                  • {source.title}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
