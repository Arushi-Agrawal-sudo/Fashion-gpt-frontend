import { memo } from 'react';

import { MessageType, type AllMessages } from '@ts/Chat';

import ErrorMessage from './ErrorMessage';
import RegularMessage from './RegularMessage';
import ShimmerBubble from './ShimmerBubble';

const MessageBubble = (props: AllMessages) => {
  switch (props.type) {
    case MessageType.ERROR:
      return <ErrorMessage {...props} />;
    case MessageType.LOADING:
      return <ShimmerBubble key={props.messageId} />;
    case MessageType.RESPONSE:
      return <RegularMessage message={props} />;
    default:
      return null;
  }
};

export default memo(MessageBubble);
