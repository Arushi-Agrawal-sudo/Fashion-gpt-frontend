import { useMutation } from '@tanstack/react-query';
import { apiUploadConversationImages } from '@network/apiCalls';

const useConversationImages = () => {
  return useMutation({
    mutationFn: ({
      conversationId,
      files,
    }: {
      conversationId: string;
      files: File[];
    }) => apiUploadConversationImages(conversationId, files),
  });
};

export default useConversationImages;
