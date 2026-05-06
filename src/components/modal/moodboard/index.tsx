import { useEffect, useState, type FC } from 'react';
import { IoMdClose } from 'react-icons/io';

import FashionLoader from '@components/FashionLoader';
import Modal from '@components/modal';
import { useGenerateMoodboard } from '@network/hooks/useGenerateMoodboard';
import { type MoodboardRequest } from '@ts/Moodboard';

import MoodboardDisplay from './MoodboardDisplay';

interface MoodboardModalProps extends MoodboardRequest {
  onClose?: () => void;
}

const MoodboardModal: FC<MoodboardModalProps> = ({
  referenceId,
  referenceType,
}) => {
  const { mutate, data, status, error } = useGenerateMoodboard();
  const [init, setInit] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Initial load
  useEffect(() => {
    if (!init && (referenceId || referenceType)) {
      setInit(true);
      mutate({ referenceId, referenceType });
    }
  }, [referenceId, referenceType, mutate, init]);

  // Regenerate — forces a brand-new Groq design
  const handleRegenerate = () => {
    setIsRegenerating(true);
    mutate(
      { referenceId, referenceType, forceRegenerate: true },
      { onSettled: () => setIsRegenerating(false) },
    );
  };

  const isPending = status === 'pending' && !isRegenerating;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className='animate-in fade-in zoom-in bg-surface border-line pointer-events-auto
                 flex h-auto max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-xl
                 border shadow-xl duration-200 lg:h-auto lg:max-w-4xl lg:rounded-xl'
    >
      {/* Header */}
      <div className='border-line/75 flex items-center justify-between border-b
                      bg-white/50 px-4 py-3 backdrop-blur-sm lg:px-6 lg:py-4'>
        <div className='flex items-center gap-3'>
          <span className='bg-brand/10 flex h-8 w-8 items-center justify-center rounded-full text-lg'>
            ✨
          </span>
          <h3 className='text-ink font-serif text-lg font-semibold tracking-wide lg:text-xl'>
            Moodboard
          </h3>
        </div>
        <button
          onClick={Modal.close}
          className='text-ink-muted hover:bg-surface-hover/30 hover:text-ink
                     flex h-8 w-8 items-center justify-center rounded-full transition-all'
        >
          <IoMdClose className='text-xl' />
        </button>
      </div>

      {/* Body */}
      <div className='scrollbar-hidden bg-canvas flex-1 overflow-y-auto'>

        {/* Initial loading */}
        {isPending && (
          <div className='text-ink-muted flex h-full min-h-[50vh] flex-col
                          items-center justify-center pb-10'>
            <FashionLoader />
            <p className='mt-4 text-sm font-medium'>Designing your moodboard…</p>
          </div>
        )}

        {/* Error */}
        {status === 'error' && (
          <div className='text-ink-muted flex h-full min-h-[30vh] flex-col
                          items-center justify-center p-8 text-center'>
            <p className='text-sm font-medium'>Failed to generate moodboard.</p>
            <p className='mt-2 text-xs text-red-500'>
              {(error as any)?.response?.data?.detail || error.message}
            </p>
            <button
              onClick={() => mutate({ referenceId, referenceType })}
              className='bg-brand hover:bg-brand-dark mt-4 rounded-lg px-4 py-2
                         text-xs font-medium text-white shadow-sm transition-colors'
            >
              Retry
            </button>
          </div>
        )}

        {/* Moodboard — shown even while regenerating (old design stays visible) */}
        {data && (
          <MoodboardDisplay
            moodboard={data.moodboard}
            images={data.images}
            onRegenerate={handleRegenerate}
            isRegenerating={isRegenerating}
          />
        )}

        {/* Regenerating overlay — only shows while data is refreshing */}
        {isRegenerating && status === 'pending' && (
          <div className='text-ink-muted flex min-h-[12vh] flex-col
                          items-center justify-center py-6'>
            <FashionLoader />
            <p className='mt-3 text-xs font-medium'>Creating a new design…</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MoodboardModal;