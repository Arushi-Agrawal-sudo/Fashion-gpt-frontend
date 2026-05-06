import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type UIEvent,
} from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import EmptyChatWindow from '@pages/chat/EmptyChatWindow';
import { ROUTES } from '@constants/routes';
import useConversation from '@network/hooks/useConversation';
import useConversationMessages from '@network/hooks/useConversationsMessages';
import { useAppDispatch, useAppSelector } from '@store';
import {
  messageState,
  setCurrentConversationId,
  setNewMessageLoading,
} from '@store/reducers/messages';
import type { Message } from '@ts/Chat';
import { combineClassnames } from '@utils';

import InputArea from './inputArea';
import ActiveConversation from './ActiveConversation';
import ChatHeader from './ChatHeader';

const Chat = () => {
  const navigate = useNavigate();
  const { conversationId } = useParams();
  const dispatch = useAppDispatch();
  const { currentConversationId, newMessages, newMessageLoading } =
    useAppSelector((state) => messageState(state));

  const {
    data: conversation,
    isSuccess: conversationSuccess,
    error: conversationError,
  } = useConversation(conversationId ?? currentConversationId ?? '');
  const { messages, isFetching } = useConversationMessages(
    conversationSuccess,
    conversationId,
  );

  const [bottomPadding, setBottomPadding] = useState(0);

  const lastScrollTop = useRef(0);
  const messagesCountRef = useRef(0);

  const scrollRef = useRef<HTMLUListElement>(null);

  const messageList = useMemo(() => {
    const fetchedIds = new Set(messages.map((m) => m.messageId));
    const deduplicatedNewMessages = newMessages.filter(
      (m) => !fetchedIds.has(m.messageId),
    );
    const newList = [...messages, ...deduplicatedNewMessages];
    if (newMessageLoading) newList.push(newMessageLoading);
    return newList;
  }, [messages, newMessages, newMessageLoading]);

  const optimisticMessageIndex = useMemo(
    () =>
      (messageList as Message[]).findIndex(
        ({ isOptimistic }) => !!isOptimistic,
      ),
    [messageList],
  );

  const showEmptyChatWindow =
    !conversationId && !currentConversationId && messageList.length === 0;

  const showActionButtons =
    !!currentConversationId && (messages.length > 0 || newMessages.length > 1);

  useEffect(() => {
    if (conversationError && conversationError.status === 404) {
      navigate(ROUTES.CHAT, { replace: true });
    }
  }, [conversationError]);

  useEffect(() => {
    dispatch(setCurrentConversationId(conversationId));
    return () => {
      dispatch(setNewMessageLoading(false));
    };
  }, [conversationId]);

  useEffect(() => {
    setTimeout(() => {
      messagesCountRef.current = messages.length;
    }, 1000);
  }, [messages]);

  useEffect(() => {
    if (optimisticMessageIndex !== -1) {
      requestAnimationFrame(() => {
        const messageNode = document.querySelector('#optimisticId');
        if (messageNode && scrollRef.current) {
          // Scroll height - User Input container height - gap - Shimmer height
          setBottomPadding(
            scrollRef.current?.clientHeight -
              messageNode.clientHeight -
              12 -
              134,
          );
        }
        requestAnimationFrame(() => {
          if (messageNode && scrollRef.current) {
            scrollRef.current.scrollTo({
              top: scrollRef?.current?.scrollHeight,
              behavior: 'smooth',
            });
          }
        });
      });
    }
  }, [optimisticMessageIndex]);

  const handleScroll = (e: UIEvent<HTMLUListElement>) => {
    const currentScrollTop = e.currentTarget.scrollTop;
    const diff = lastScrollTop.current - currentScrollTop;

    if (
      !isFetching &&
      messagesCountRef.current === messages.length &&
      diff > 0 &&
      bottomPadding > 0
    ) {
      setBottomPadding((prev) => Math.max(0, prev - diff));
    }

    lastScrollTop.current = currentScrollTop;
  };

  return (
    <div className='bg-canvas relative flex h-dvh w-full flex-col overflow-hidden'>
      {!showEmptyChatWindow && (
        <ChatHeader
          currentConversationId={currentConversationId}
          messageList={messageList}
          conversation={conversation}
          showActionButtons={showActionButtons}
        />
      )}
      <div
        className={combineClassnames(
          'relative flex h-full min-h-0 w-full flex-1 flex-col items-center overflow-hidden px-4 lg:px-6',
          showEmptyChatWindow ? 'justify-center' : 'justify-start',
        )}
      >
        {showEmptyChatWindow ? (
          <EmptyChatWindow />
        ) : (
          <ActiveConversation
            ref={scrollRef}
            bottomPadding={bottomPadding}
            messages={messageList}
            onScroll={handleScroll}
          />
        )}
      </div>
      <InputArea />
    </div>
  );
};

export default memo(Chat);