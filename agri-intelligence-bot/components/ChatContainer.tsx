import React, { useRef, useEffect } from 'react';
import { Message, CropData } from '../types';
import MessageItem from './MessageItem';
import InputArea from './InputArea';

interface ChatContainerProps {
  messages: Message[];
  isProcessing: boolean;
  onSendMessage: (text: string) => void;
  activeData: CropData[];
}

const ChatContainer: React.FC<ChatContainerProps> = ({ messages, isProcessing, onSendMessage, activeData }) => {
  const chatBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex-1 flex flex-col min-h-0 p-4 lg:p-6 bg-transparent">
      <div ref={chatBoxRef} className="flex-1 overflow-y-auto space-y-6 pb-4">
        {messages.map((msg) => (
          <MessageItem key={msg.id} message={msg} onSendMessage={onSendMessage} activeData={activeData} />
        ))}
      </div>
      <div className="mt-auto pt-4">
        <InputArea onSend={onSendMessage} disabled={isProcessing} />
      </div>
    </div>
  );
};

export default ChatContainer;