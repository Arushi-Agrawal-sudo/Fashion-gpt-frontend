import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@constants/routes';
import useDeleteCollection from '@network/hooks/useDeleteCollection';
import type { DeleteCollectionModalProps } from '@ts/modal';

import Dialog from './Dialog';
import Modal from '.';

const DeleteCollectionModal: FC<DeleteCollectionModalProps> = ({
  collectionId,
}) => {
  const navigate = useNavigate();
  const { mutateAsync } = useDeleteCollection();

  const handleDelete = async () => {
    if (!collectionId) return;

    try {
      await mutateAsync(collectionId);
      navigate(ROUTES.COLLECTIONS, { replace: true });
    } catch (error) {
      console.error(`Error deleting collection: ${error}`);
    } finally {
      Modal.close();
    }
  };

  return (
    <Dialog
      title='Delete Collection'
      label='Are you sure you want to delete this collection?'
      cancelLabel='Cancel'
      confirmLabel='Delete'
      onCancel={() => Modal.close()}
      onConfirm={handleDelete}
      classNames={{
        confirm: 'bg-red-600 text-white hover:bg-red-700 hover:shadow-lg',
      }}
    />
  );
};

export default DeleteCollectionModal;
