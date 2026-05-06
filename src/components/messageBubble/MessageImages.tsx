import { memo } from 'react';

import EnhancedImage from '@components/EnhancedImage';
import SasImage from '@components/SasImage';
import type { ChatImage } from '@ts/Chat';
import { combineClassnames } from '@utils';

interface MessageImages {
  images: ChatImage[];
  className?: string;
}

const GoogleLinkChip = ({ image }: { image: ChatImage }) => {
  const domain = (() => {
    try {
      return new URL(image.sourceUrl!).hostname.replace('www.', '');
    } catch {
      return image.sourceUrl;
    }
  })();

  return (
    <a
      href={image.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={image.filename}
      className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-sm transition-colors hover:bg-gray-50 hover:border-gray-300 max-w-[200px]"
    >
      <img
        src={`https://www.google.com/s2/favicons?domain=${domain}&sz=16`}
        alt=""
        className="h-4 w-4 flex-shrink-0"
      />
      <span className="truncate font-medium text-gray-700">{image.filename}</span>
      <span className="flex-shrink-0 text-[10px] text-gray-400">{domain}</span>
    </a>
  );
};

const MessageImages = ({ images, className }: MessageImages) => {
  const visualImages = images.filter((img) => img.originalUrl);
  const linkOnlyImages = images.filter((img) => !img.originalUrl && img.sourceUrl);

  return (
    <div className={combineClassnames('mt-2 flex flex-col gap-3', className)}>
      {/* Image cards (catalog + Google images with a URL) */}
      {visualImages.length > 0 && (
        <div className="flex flex-wrap items-end justify-start gap-3">
          {visualImages.map((image) => {
            const { imageId, originalUrl, isLocal, sourceUrl } = image;
            const card = isLocal ? (
              <EnhancedImage
                key={imageId}
                image={image}
                src={originalUrl}
                showAddToCollectionButton={false}
              />
            ) : (
              <SasImage
                key={imageId}
                image={image}
              />
            );

            return card;
          })}
        </div>
      )}

      {/* Link-only chips for Google web results without images */}
      {linkOnlyImages.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <p className="w-full text-[11px] font-medium text-gray-400 uppercase tracking-wide">Trending on Elle &amp; Vogue</p>
          {linkOnlyImages.map((image) => (
            <GoogleLinkChip key={image.imageId} image={image} />
          ))}
        </div>
      )}
    </div>
  );
};

export default memo(MessageImages);
