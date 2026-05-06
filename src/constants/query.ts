export const QUERY_KEYS = {
  conversationsList: ['conversations'],
  createConversation: ['conversations'],
  getConversation: (conversationId: string) => ['conversation', conversationId],
  getConversationMessages: (conversationId: string) => [
    'conversation',
    conversationId,
    'messages',
  ],
  conversationChat: (conversationId: string) => [
    'conversation',
    conversationId,
    'chat',
  ],
  collectionsList: ['collections'],
  getSasImage: (imageId?: string) => ['sas_image', imageId],
  getCollection: (collectionId: string) => ['collection', collectionId],
  // collectionImage — which collections does a single image belong to
  collectionImage: (imageId?: string) => ['collection-image', imageId],
  // collectionImages — paginated images inside a collection (separate key to avoid cache collision)
  collectionImages: (collectionId?: string) => ['collection-images', collectionId],
};