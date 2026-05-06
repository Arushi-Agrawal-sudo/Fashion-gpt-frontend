import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@constants/routes';
import useDeleteConversation from '@network/hooks/useDeleteConversation';
import type { DeleteConversationModalProps } from '@ts/modal';

import Modal from '.';
import Dialog from './Dialog';

const DeleteConversationModal: FC<DeleteConversationModalProps> = ({
  conversationId,
}) => {
  const navigate = useNavigate();
  const { mutateAsync } = useDeleteConversation();

  const handleDelete = async () => {
    if (!conversationId) return;

    try {
      await mutateAsync(conversationId);
      navigate(ROUTES.CHAT, { replace: true });
    } catch (error) {
      console.error(`Error deleting conversation: ${error}`);
    } finally {
      Modal.close();
    }
  };

  return (
    <Dialog
      title='Delete Conversation'
      label='Are you sure you want to delete this conversation?'
      cancelLabel='Cancel'
      confirmLabel='Delete'
      onCancel={Modal.close}
      onConfirm={handleDelete}
      classNames={{
        confirm: 'bg-red-600 text-white hover:bg-red-700 hover:shadow-lg',
      }}
    />
  );
};

export default DeleteConversationModal;
