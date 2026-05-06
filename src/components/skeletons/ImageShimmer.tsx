import { combineClassnames } from '@utils';

interface ImageShimmerProps {
  className?: string;
}

const ImageShimmer = ({ className }: ImageShimmerProps) => {
  return (
    <div
      className={combineClassnames(
        'group image-shimmer relative h-40 w-40 overflow-hidden rounded-lg',
        className,
      )}
    />
  );
};

export default ImageShimmer;
