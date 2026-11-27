import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { awardsApi } from '../api/awards';
import { AwardEdition } from '../types';

export const AWARDS_QUERY_KEY = ['awards'];

export function useAwards() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: AWARDS_QUERY_KEY,
    queryFn: () => awardsApi.getAll(),
  });

  const saveMutation = useMutation({
    mutationFn: (award: Partial<AwardEdition>) => {
      if (award.id) {
        return awardsApi.update(award.id, award);
      }
      return awardsApi.create(award);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AWARDS_QUERY_KEY });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => awardsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AWARDS_QUERY_KEY });
    },
  });

  return {
    ...query,
    awards: query.data || [],
    saveMutation,
    deleteMutation,
    saveAward: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    deleteAward: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
