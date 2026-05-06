import { memo, useMemo, type RefObject, type UIEventHandler } from 'react';

import Scrollbar from '@components/Scrollbar';
import type { AllMessages, MessageSection } from '@ts/Chat';
import { getDisplayDate } from '@utils';

import MessageSections from './MessageSections';

interface ActiveConversationProps {
  ref: RefObject<HTMLUListElement | null>;
  messages: AllMessages[];
  bottomPadding: number;
  onScroll: UIEventHandler<HTMLUListElement>;
}

const ActiveConversation = ({
  ref,
  bottomPadding,
  messages = [],
  onScroll,
}: ActiveConversationProps) => {
  const messageSections = useMemo(() => {
    return Object.entries(
      messages.reduce<Record<string, AllMessages[]>>((sections, message) => {
        const displayDate = getDisplayDate(message.createdAt || Date.now());
        if (sections[displayDate]) {
          sections[displayDate].push(message);
        } else {
          sections[displayDate] = [message];
        }

        return sections;
      }, {}),
    ).map<MessageSection>(([key, value]) => ({
      displayTime: key,
      messages: value,
    }));
  }, [messages]);

  return (
    <>
      <ul
        ref={ref}
        className='scrollbar-hidden flex h-full w-full max-w-[1000px] flex-col gap-4 overflow-y-auto py-3 lg:py-6'
        style={{ paddingBottom: bottomPadding }}
        onScroll={onScroll}
      >
        <MessageSections messageSections={messageSections} />
        <Scrollbar />
      </ul>
    </>
  );
};

export default memo(ActiveConversation);
