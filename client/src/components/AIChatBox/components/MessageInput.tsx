import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send } from 'lucide-react';

interface MessageInputProps {
  onSend: (content: string) => void;
  isLoading: boolean;
  maxLength?: number;
}

export function MessageInput({
  onSend,
  isLoading,
  maxLength = 2000,
}: MessageInputProps) {
  const [content, setContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (content.trim() && !isLoading) {
      onSend(content);
      setContent('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
      e.preventDefault();
      handleSend();
    }
  };

  // 自动调整高度
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        120
      )}px`;
    }
  }, [content]);

  return (
    <div className="border-t p-4 space-y-2">
      <Textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value.slice(0, maxLength))}
        onKeyDown={handleKeyDown}
        placeholder="输入您的问题... (Shift+Enter 换行)"
        disabled={isLoading}
        className="resize-none"
        rows={1}
      />

      <div className="flex justify-between items-center">
        <span className="text-xs text-muted-foreground">
          {content.length} / {maxLength}
        </span>

        <Button
          onClick={handleSend}
          disabled={!content.trim() || isLoading}
          size="sm"
        >
          <Send className="w-4 h-4 mr-2" />
          发送
        </Button>
      </div>
    </div>
  );
}
