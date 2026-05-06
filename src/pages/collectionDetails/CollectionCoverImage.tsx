import { BsImage } from 'react-icons/bs';

import EnhancedImage from '@components/EnhancedImage';
import useSasImage from '@network/hooks/useSasImage';
import type { ChatImage } from '@ts/Chat';
import { combineClassnames } from '@utils';

interface CollectionCoverImage {
  loading: boolean;
  coverImage?: ChatImage;
  buttonClassName?: (loading?: boolean) => string;
  className?: string;
}

const CollectionCoverImage = ({
  loading,
  coverImage,
  buttonClassName,
  className,
}: CollectionCoverImage) => {
  const { image } = useSasImage(coverImage);

  if (!image || !coverImage) {
    return (
      <div
        className={combineClassnames(
          'flex h-full w-full items-center justify-center bg-linear-to-r from-gray-100 to-gray-200',
          buttonClassName?.(loading),
        )}
      >
        <BsImage className='text-6xl text-gray-300' />
      </div>
    );
  }

  return (
    <EnhancedImage
      image={image}
      src={image.originalUrl}
      loadingButtonClassName={buttonClassName}
      buttonClassName='h-full w-full lg:h-full lg:w-full'
      className={combineClassnames(
        'h-full w-full object-cover brightness-50',
        className,
      )}
      showAddToCollectionButton={false}
    />
  );
};

export default CollectionCoverImage;
