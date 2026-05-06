import {
  useState,
  useRef,
  type FormEvent,
  type ChangeEvent,
  type FC,
} from 'react';
import { IoMdClose, IoMdImage } from 'react-icons/io';

import { useAppSelector } from '@store';
import { modalManager } from '@store/reducers/modals';
import useCreateCollection from '@network/hooks/useCreateCollection';
import { useAuth } from '@context/AuthContext';

import Modal from '.';

const CreateCollectionModal: FC<undefined> = () => {
  const { modalProps } = useAppSelector(modalManager);
  const { user } = useAuth();

  const { onClose } = modalProps || {};

  const [name, setName] = useState('Favorites');
  const [description, setDescription] = useState('Favorites');
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutateAsync, isPending } = useCreateCollection();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    await mutateAsync({
      name,
      description,
      userId: user?.userId ?? '',
      coverImage: coverImage || undefined,
    });
    Modal.close();
  };

  const handleClose = () => {
    onClose?.();
    Modal.close();
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className='animate-in fade-in zoom-in bg-canvas pointer-events-auto w-full max-w-xl overflow-hidden rounded-t-xl shadow-2xl duration-200 lg:rounded-xl'
    >
      <div className='border-b-line/75 flex items-center justify-between border-b px-4 pt-4 pb-2 lg:px-6 lg:pt-6 lg:pb-3'>
        <h2 className='text-brand text-base font-semibold lg:text-xl'>
          Create New Collection
        </h2>
        <button
          onClick={handleClose}
          className='cursor-pointer text-gray-900'
        >
          <IoMdClose className='size-5' />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className='flex flex-col'
      >
        <div className='space-y-5 px-4 pt-4 lg:px-6 lg:pt-6'>
          <div className='space-y-1.5'>
            <label
              htmlFor='collectionName'
              className='block text-xs font-medium text-gray-700 lg:text-sm'
            >
              Collection Name
            </label>
            <input
              id='collectionName'
              type='text'
              value={name}
              maxLength={50}
              onChange={(e) => setName(e.target.value)}
              placeholder='e.g., Summer 2025, Bridal Collection'
              className='border-line focus:border-brand focus:ring-brand/50 w-full rounded-lg border px-2 py-2 text-sm text-gray-700 placeholder-gray-400 transition-all focus:ring-2 focus:outline-none lg:px-4 lg:py-2.5 lg:text-base'
              required
            />
          </div>

          <div className='space-y-1.5'>
            <span className='block text-xs font-medium text-gray-700 lg:text-sm'>
              Cover Image
            </span>
            <div
              onClick={() => fileInputRef.current?.click()}
              className='border-line hover:border-brand/50 group flex h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-2 transition-all'
            >
              {previewUrl ? (
                <div className='relative h-32 w-full overflow-hidden rounded-md px-4'>
                  <img
                    src={previewUrl}
                    alt='Preview'
                    className='h-full w-full object-contain'
                  />
                  <button
                    type='button'
                    onClick={(e) => {
                      e.stopPropagation();
                      setCoverImage(null);
                      setPreviewUrl(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className='bg-canvas/80 text-brand absolute top-0 right-0 cursor-pointer rounded-full p-1 shadow-sm backdrop-blur-sm transition-colors hover:bg-white hover:text-red-500'
                  >
                    <IoMdClose size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <div className='bg-brand/10 text-brand rounded-full p-3 transition-transform group-hover:scale-110'>
                    <IoMdImage className='size-6' />
                  </div>
                  <div className='text-center'>
                    <p className='text-xs font-medium text-gray-700 group-hover:text-gray-900 lg:text-sm'>
                      {'Click to upload cover image'}
                    </p>
                    <p className='text-xss text-gray-500 lg:text-xs'>
                      {'SVG, PNG, JPG or GIF (max. 2MB)'}
                    </p>
                  </div>
                </>
              )}
              <input
                ref={fileInputRef}
                type='file'
                accept='image/*'
                className='hidden'
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setCoverImage(file);
                    setPreviewUrl(URL.createObjectURL(file));
                  }
                }}
              />
            </div>
          </div>

          <div className='space-y-1.5'>
            <label
              htmlFor='description'
              className='block text-xs font-medium text-gray-700 lg:text-sm'
            >
              Description
              <span className='font-normal text-gray-500'>(optional)</span>
            </label>
            <textarea
              id='description'
              rows={4}
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder='Describe this collection...'
              className='border-line focus:border-brand focus:ring-brand/50 w-full resize-none rounded-lg border px-2 py-2 text-sm text-gray-700 placeholder-gray-400 transition-all focus:ring-2 focus:outline-none lg:px-4 lg:py-2.5 lg:text-base'
            />
          </div>
        </div>

        <div className='border-line/75 mt-8 flex justify-end gap-3 border-t px-6 pt-4 pb-6'>
          <button
            type='button'
            onClick={onClose}
            className='border-line flex w-full cursor-pointer items-center justify-center rounded-lg border px-6 py-2.5 text-xs font-medium text-gray-700 transition-all duration-150 outline-none active:scale-95 lg:w-fit lg:text-sm'
          >
            Cancel
          </button>
          <button
            type='submit'
            disabled={isPending}
            className='bg-brand h-11 w-full cursor-pointer rounded-lg px-6 py-2.5 text-xs font-medium text-white shadow-sm transition-colors outline-none active:scale-95 lg:w-fit lg:text-sm'
          >
            Create Collection
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCollectionModal;
