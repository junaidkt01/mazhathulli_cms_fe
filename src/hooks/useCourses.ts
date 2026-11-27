import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { coursesApi } from '../api/courses';
import { Course } from '../types';

export const COURSES_QUERY_KEY = ['courses'];

export function useCourses() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: COURSES_QUERY_KEY,
    queryFn: () => coursesApi.getAll(),
  });

  const saveMutation = useMutation({
    mutationFn: (course: Partial<Course>) => {
      if (course.id) {
        return coursesApi.update(course.id, course);
      }
      return coursesApi.create(course);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COURSES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string | number) => coursesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COURSES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  return {
    ...query,
    courses: query.data || [],
    saveMutation,
    deleteMutation,
    saveCourse: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    deleteCourse: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
