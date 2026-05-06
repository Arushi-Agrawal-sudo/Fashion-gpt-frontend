import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MdOutlineDelete } from 'react-icons/md';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import SasImage from '@components/SasImage';
import ImageShimmer from '@components/skeletons/ImageShimmer';
import { ROUTES } from '@constants/routes';
import { QUERY_KEYS } from '@constants/query';
import useInfiniteScroll from '@hooks/useInfiniteScroll';
import useCollection from '@network/hooks/useCollection';
import useCollectionImages from '@network/hooks/useCollectionImages';
import { apiRemoveImageFromCollection } from '@network/apiCalls';
import { setCurrentCollectionId } from '@store/reducers/collections';
import { useAppDispatch } from '@store';
import type { ChatImage } from '@ts/Chat';

import CollectionDetailsHeader from './CollectionDetailsHeader';

interface CollectionImageItemProps {
  image: ChatImage;
  collectionId: string;
  onDelete: (imageId: string) => void;
  isDeleting: boolean;
}

// Renders a single image tile in the collection grid.
//
// Three cases:
//  1. Link chip   — is_local=true,  originalUrl=""  → skip (nothing to show)
//  2. Google card — is_local=true,  originalUrl set → render <img> directly (CDN URL, no SAS needed)
//  3. Catalog img — is_local=false                  → use SasImage (auto-refreshed Azure SAS URL)
const CollectionImageItem = ({ image, onDelete, isDeleting }: CollectionImageItemProps) => {
  // Case 1: link chip — no visual content, skip entirely
  if (image.isLocal && !image.originalUrl) return null;

  const deleteButton = (
    <button
      onClick={(e) => { e.stopPropagation(); onDelete(image.imageId); }}
      disabled={isDeleting}
      className='absolute top-1.5 right-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity duration-150 hover:bg-red-600 group-hover:opacity-100 disabled:opacity-50'
      title='Remove from collection'
    >
      <MdOutlineDelete className='text-sm' />
    </button>
  );

  // Case 2: Google / external image
  if (image.isLocal) {
    return (
      <div className='group relative m-1 aspect-square w-full overflow-hidden rounded-lg'>
        <img
          src={image.originalUrl}
          alt={image.filename ?? 'fashion image'}
          className='h-full w-full object-cover'
          loading='lazy'
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        {deleteButton}
      </div>
    );
  }

  // Case 3: catalog image with Azure blob
  return (
    <div className='group relative m-1 aspect-square w-full overflow-hidden rounded-lg'>
      <SasImage
        image={image}
        buttonClassName='w-full h-full aspect-square lg:w-full lg:h-full'
        className='h-full w-full rounded-lg'
      />
      {deleteButton}
    </div>
  );
};

const CollectionDetail = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { collectionId } = useParams();

  const {
    data: collection,
    isLoading: loadingCollection,
    error: collectionError,
  } = useCollection(collectionId!);

  const {
    images,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    isLoading: loadingImages,
    leftImages,
  } = useCollectionImages(collectionId!);

  const { lastElementRef } = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage || loadingImages,
    onLoadMore: fetchNextPage,
  });

  const { mutate: removeImage, variables: deletingImageId, isPending: isDeleting } = useMutation({
    mutationFn: (imageId: string) =>
      apiRemoveImageFromCollection(collectionId!, imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.collectionImages(collectionId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.collectionsList });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.getCollection(collectionId!) });
    },
  });

  // Exclude link chips (is_local + no URL) — they have no visual to display
  const visibleImages = images.filter(
    (img) => !(img.isLocal && !img.originalUrl),
  );

  const numLoadingImages = leftImages > 5 ? 5 : leftImages;

  useEffect(() => {
    if (collectionError && collectionError.status === 404) {
      navigate(ROUTES.COLLECTIONS, { replace: true });
    }
  }, [collectionError]);

  useEffect(() => {
    dispatch(setCurrentCollectionId(collectionId));
    return () => {
      dispatch(setCurrentCollectionId());
    };
  }, []);

  return (
    <div className='bg-canvas scrollbar-hidden relative flex h-fit min-h-dvh w-full flex-col'>
      <CollectionDetailsHeader
        isLoading={loadingCollection}
        collection={collection}
      />
      <main className='grid w-full grid-cols-[repeat(auto-fill,minmax(160px,1fr))] place-items-center content-start gap-4 p-4 lg:gap-8 lg:p-8'>
        {visibleImages.map((image) => (
          <CollectionImageItem
            key={image.imageId}
            image={image}
            collectionId={collectionId!}
            onDelete={removeImage}
            isDeleting={isDeleting && deletingImageId === image.imageId}
          />
        ))}
        {Array.from({ length: numLoadingImages }).map((_, index) => (
          <ImageShimmer key={index} className='m-1 rounded-lg' />
        ))}
        {hasNextPage && <div ref={lastElementRef} />}
      </main>
    </div>
  );
};

export default CollectionDetail;