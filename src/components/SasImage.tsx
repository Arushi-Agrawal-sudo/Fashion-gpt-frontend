import { memo } from 'react';

import useSasImage from '@network/hooks/useSasImage';
import type { ChatImage } from '@ts/Chat';

import EnhancedImage, { type EnhancedImageProps } from './EnhancedImage';

interface SasImageProps extends EnhancedImageProps {
  image: ChatImage;
  className?: string;
}

/**
 * SasImage — renders a catalog image with an auto-refreshed SAS URL.
 *
 * Key fix: the streaming message already contains a valid `originalUrl`
 * (SAS token generated fresh on the backend). We use that as the IMMEDIATE
 * src so the image renders instantly without waiting for the useSasImage
 * API call to complete. Once the hook returns a refreshed URL we swap it in.
 *
 * Without this, src starts as `undefined` while the fetch is in-flight,
 * onLoad never fires, and the image stays as a shimmer forever.
 */
const SasImage = ({ image, ...rest }: SasImageProps) => {
  const { image: sasImage } = useSasImage(image);

  // Prefer the freshly-fetched SAS URL; fall back to the one already in the
  // message payload (always valid for at least 24h from when it was created).
  const src = sasImage?.originalUrl ?? image.originalUrl;

  return (
    <EnhancedImage
      {...rest}
      src={src}
      image={image}
    />
  );
};

export default memo(SasImage);