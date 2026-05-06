import { memo, useMemo } from 'react';
import { Virtuoso, type ContextProp } from 'react-virtuoso';

import ChatCardSkeleton from '@components/skeletons/ChatCardSkeleton';
import { LABELS } from '@constants/labels';
import useConversationsList from '@network/hooks/useConversationsList';
import { useAppSelector } from '@store';
import { messageState } from '@store/reducers/messages';

import ChatHistoryCard from './ChatHistoryCard';

const { NO_CONVERSATIONS_FOUND } = LABELS;

interface FooterProps extends ContextProp<any> {
  loading: boolean;
}

const Footer = ({ loading, ...props }: FooterProps) => {
  if (!loading)
    return (
      <div
        {...props}
        className='h-2'
      />
    );

  return (
    <>
      <ChatCardSkeleton />
      <ChatCardSkeleton />
      <ChatCardSkeleton />
    </>
  );
};

const EmptyPlaceholder = () => {
  return (
    <div className='text-ink-muted flex flex-1 flex-col items-center justify-center py-6'>
      <p className='text-sm'>{NO_CONVERSATIONS_FOUND}</p>
    </div>
  );
};

const ChatHistoryList = () => {
  const {
    isLoading,
    conversations,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useConversationsList();

  const { newConversationLoading } = useAppSelector(messageState);

  const conversationList = useMemo(() => {
    if (!newConversationLoading) return conversations;

    return [newConversationLoading, ...conversations];
  }, [conversations, newConversationLoading]);

  if (isLoading) {
    return (
      <>
        <ChatCardSkeleton />
        <ChatCardSkeleton />
        <ChatCardSkeleton />
      </>
    );
  }

  return (
    <div className='flex h-full w-full flex-1 flex-col overflow-y-auto'>
      <Virtuoso
        className='scrollbar relative flex h-full w-full flex-1 flex-col overflow-y-auto'
        data={conversationList}
        totalCount={conversations.length}
        itemSize={() => 64}
        itemContent={(_, data) => {
          if (typeof data === 'boolean') return <ChatCardSkeleton />;

          const { conversationId, imageCount, messageCount, title } = data;

          return (
            <ChatHistoryCard
              key={conversationId}
              conversationId={conversationId}
              title={title}
              numberOfMessages={messageCount}
              numberOfImages={imageCount}
            />
          );
        }}
        components={{
          Header: (props) => (
            <div
              {...props}
              className='h-2'
            />
          ),
          Footer: (props) => (
            <Footer
              {...props}
              loading={hasNextPage && isFetchingNextPage}
            />
          ),
          EmptyPlaceholder,
          List: (props) => (
            <div
              className='p-2'
              {...props}
            />
          ),
        }}
        endReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
      />
    </div>
  );
};

export default memo(ChatHistoryList);
