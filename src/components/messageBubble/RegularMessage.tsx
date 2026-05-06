import { memo, useEffect, useRef } from 'react';

import type { ChatImage, Message } from '@ts/Chat';
import { combineClassnames } from '@utils';

import MessageContent from './MessageContent';
import MessageHeader from './MessageHeader';
import MessageImages from './MessageImages';

interface RegularMessageProps {
  message: Message;
}

const RegularMessage = ({ message }: RegularMessageProps) => {
  const { role, createdAt, messageId, text, images, isOptimistic } = message;
  const ref = useRef<HTMLDivElement>(null);

  const isAssistant = role === 'assistant';
  const showImages = images && images.length > 0;

  useEffect(() => {
    if (isOptimistic) {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [isOptimistic]);

  return (
    <div
      key={messageId}
      ref={ref}
      id={messageId}
      className={combineClassnames(
        `flex animate-[fadeIn_0.3s] flex-col gap-3`,
        isAssistant ? 'items-start pb-4' : 'items-end',
      )}
    >
      <MessageHeader
        createdAt={createdAt || Date.now()}
        isAssistant={isAssistant}
      />
      <div className={'bg-surface-hover/50 max-w-[90%] rounded-xl p-4'}>
        <div
          className={
            'prose prose-slate text-ink max-w-none list-disc leading-relaxed'
          }
        >
          <MessageContent text={text} />
        </div>
        {showImages && isAssistant && (
          <MessageImages
            images={images as ChatImage[]}
            className='items-start justify-start'
          />
        )}
      </div>
      {showImages && !isAssistant && (
        <div className='flex max-w-[90%] items-end'>
          <MessageImages images={images as ChatImage[]} />
        </div>
      )}
    </div>
  );
};

export default memo(RegularMessage);
