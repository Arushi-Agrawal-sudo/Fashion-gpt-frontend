import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from '@constants/query';
import { STORAGE_KEYS } from '@constants/storage';
import { apiGetImageById } from '@network/apiCalls';
import type { StorageSasImages } from '@ts/storage';
import type { ChatImage } from '@ts/Chat';

const getStoredSasImage = (imageId?: string): ChatImage | undefined => {
  if (!imageId) return undefined;
  try {
    const stringSasImages = localStorage.getItem(STORAGE_KEYS.IMAGE_SAS_URLS);
    if (!stringSasImages) return undefined;
    const sasImages: StorageSasImages = JSON.parse(stringSasImages);
    const stored = sasImages[imageId];
    if (
      stored &&
      typeof stored.expiry === 'number' &&
      stored.expiry > Date.now()
    ) {
      return stored;
    }
  } catch {
    return undefined;
  }
  return undefined;
};

const useSasImage = (chatImage?: ChatImage) => {
  // If the message payload already carries a valid (non-expired) SAS URL,
  // use it as initialData so the image renders immediately without a fetch.
  const getInitialData = (): ChatImage | undefined => {
    // Skip entirely for Google images — they use direct CDN URLs,
    // not SAS blob storage. Returning cache for them would serve
    // a stale blob URL that 404s.
    if (
      chatImage?.isLocal ||
      chatImage?.imageId?.startsWith('google-img-') ||
      chatImage?.imageId?.startsWith('google-link-')
    ) return undefined;

    // 1. Check localStorage cache first
    const cached = getStoredSasImage(chatImage?.imageId);
    if (cached) return cached;

    // 2. Fall back to the URL already present in the message payload
    if (
      chatImage?.originalUrl &&
      typeof chatImage.expiry === 'number' &&
      chatImage.expiry > Date.now()
    ) {
      return chatImage;
    }

    return undefined;
  };

  const { data: image } = useQuery({
    queryKey: QUERY_KEYS.getSasImage(chatImage?.imageId),
    queryFn: () => apiGetImageById(chatImage?.imageId || ''),
    // Do NOT fetch for Google images (google-img-*, google-link-*) or local
    // user uploads — these are not stored in the backend image registry
    // and will return 404, flooding the console with errors.
    enabled: !!chatImage?.imageId &&
      !chatImage.isLocal &&
      !chatImage.imageId.startsWith('google-img-') &&
      !chatImage.imageId.startsWith('google-link-'),
    initialData: getInitialData,
    staleTime: (query) => {
      const data = query.state.data;
      if (!data?.expiry) return 0;
      // Mark as fresh until the SAS token actually expires
      return Math.max(0, data.expiry - Date.now());
    },
  });

  useEffect(() => {
    if (image?.imageId && image.expiry && image.expiry > Date.now()) {
      const stored = getStoredSasImage(image.imageId);
      if (stored?.expiry === image.expiry) return;

      try {
        const stringSasImages = localStorage.getItem(
          STORAGE_KEYS.IMAGE_SAS_URLS,
        );
        const sasImages: StorageSasImages = stringSasImages
          ? JSON.parse(stringSasImages)
          : {};
        sasImages[image.imageId] = image;
        localStorage.setItem(
          STORAGE_KEYS.IMAGE_SAS_URLS,
          JSON.stringify(sasImages),
        );
      } catch (error) {
        console.error('Failed to save SAS image:', error);
      }
    }
  }, [image]);

  return { image };
};

export default useSasImage;