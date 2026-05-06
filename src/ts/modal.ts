import type { IconType } from 'react-icons';

import type { ChatImage, Collection } from './Chat';

export interface AddToCollectionModalProps {
  image: ChatImage;
}

export interface MoodboardModalProps {
  referenceId: string;
  referenceType: 'CONVERSATION' | 'COLLECTION';
}

export interface DeleteConversationModalProps {
  conversationId: string;
}

export interface DeleteCollectionModalProps {
  collectionId: string;
}

export interface EditCollectionModalProps {
  collection: Collection;
}

export interface ShareCollectionModalProps {
  collection: Collection;
}

export interface OptionMenuItem {
  label: string;
  onClick?: () => void;
  icon?: IconType;
}

export interface OptionMenuProps {
  title?: string;
  items: OptionMenuItem[];
}

export interface DialogProps {
  title: string;
  label: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  classNames?: {
    container?: string;
    header?: string;
    content?: string;
    title?: string;
    label?: string;
    buttonContainer?: string;
    cancel?: string;
    confirm?: string;
  };
}

export interface ModalPropsMap {
  CREATE_COLLECTION: undefined;
  EDIT_COLLECTION: EditCollectionModalProps;
  SHARE_COLLECTION: ShareCollectionModalProps;
  IMAGE_MODAL: ChatImage;
  ADD_TO_COLLECTION: AddToCollectionModalProps;
  MOODBOARD_MODAL: MoodboardModalProps;
  DELETE_CONVERSATION: DeleteConversationModalProps;
  DELETE_COLLECTION: DeleteCollectionModalProps;
  OPTION_MENU: OptionMenuProps;
  BULK_UPLOAD: undefined;
}