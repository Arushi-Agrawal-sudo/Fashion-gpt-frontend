import { useMutation, type UseMutationOptions } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

import type { MoodboardRequest, MoodboardResponse } from '@ts/Moodboard';

import { apiGenerateMoodboard } from '../apiCalls';

export const useGenerateMoodboard = (
  options?: UseMutationOptions<MoodboardResponse, AxiosError, MoodboardRequest>,
) => {
  return useMutation({
    mutationFn: (body: MoodboardRequest) => apiGenerateMoodboard(body),
    ...options,
  });
};
