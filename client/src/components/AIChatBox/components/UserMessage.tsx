import React from 'react';
import { Message } from '../types';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface UserMessageProps {
  message: Message;
}

export function UserMessage({ message }: UserMessageProps) {
  return (
    <div className="flex justify-end">
      <div className="flex flex-col items-end gap-1 max-w-xs">
        <div className="bg-blue-500 text-white rounded-lg p-3 break-words">
          <p className="text-sm">{message.content}</p>
        </div>
        <span className="text-xs text-muted-foreground">
          {format(new Date(message.timestamp), 'HH:mm', { locale: zhCN })}
        </span>
      </div>
    </div>
  );
}
