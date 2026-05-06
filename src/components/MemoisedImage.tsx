import { forwardRef, memo, type ReactEventHandler } from 'react';

interface ImageProps {
  src?: string;
  alt?: string;
  className?: string;
  onLoad?: ReactEventHandler<HTMLImageElement>;
  onError?: ReactEventHandler<HTMLImageElement>;
}

const MemoisedImage = forwardRef<HTMLImageElement, ImageProps>(
  ({ src, alt, className, onLoad, onError }: ImageProps, ref) => {
    return (
      <img
        ref={ref}
        src={src}
        alt={alt}
        className={className}
        onLoad={onLoad}
        onError={onError}
        loading='lazy'
      />
    );
  },
);

export default memo(MemoisedImage);
