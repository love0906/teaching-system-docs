import React from 'react';
import { Button } from '@/components/ui/button';
import { Lightbulb } from 'lucide-react';

interface ChatFooterProps {
  onToggleRecommendations?: () => void;
}

export function ChatFooter({ onToggleRecommendations }: ChatFooterProps) {
  return (
    <div className="border-t p-2 flex items-center justify-between">
      <p className="text-xs text-muted-foreground">由 AI 助教提供支持</p>
      {onToggleRecommendations && (
        <Button
          size="sm"
          variant="ghost"
          className="h-8 text-xs"
          onClick={onToggleRecommendations}
        >
          <Lightbulb className="w-3 h-3 mr-1" />
          推荐资料
        </Button>
      )}
    </div>
  );
}
