import { memo } from 'react';

import type { MessageSection } from '@ts/Chat';
import MessageBubble from '@components/messageBubble';

interface MessageSectionProps {
  messageSections: MessageSection[];
}

const MessageSections = ({ messageSections }: MessageSectionProps) => {
  return (
    <>
      {messageSections.map(({ displayTime, messages }, sectionIdx) => (
        <div
          key={`section-${displayTime}-${sectionIdx}`}
          className='relative flex w-full flex-col gap-2'
        >
          <p className='bg-line text-ink sticky top-0 z-5 w-fit self-center rounded-lg px-2 py-1 text-xs font-bold sm:text-base'>
            {displayTime}
          </p>
          <div className='flex w-full flex-col gap-2'>
            {messages.map((message, msgIdx) => (
              <MessageBubble
                key={message.messageId || `msg-${sectionIdx}-${msgIdx}`}
                {...message}
              />
            ))}
          </div>
        </div>
      ))}
    </>
  );
};

export default memo(MessageSections);
