import { apiClient } from './client';
import { Course } from '../types';

export const coursesApi = {
  getAll: () => {
    return apiClient<Course[]>('/admin/courses');
  },

  getById: (id: string | number) => {
    return apiClient<Course>(`/admin/courses/${id}`);
  },

  create: (course: Partial<Course>) => {
    return apiClient<Course>('/admin/courses', {
      method: 'POST',
      body: JSON.stringify(course),
    });
  },

  update: (id: string | number, course: Partial<Course>) => {
    return apiClient<Course>(`/admin/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(course),
    });
  },

  delete: (id: string | number) => {
    return apiClient<{ status: string; message: string }>(`/admin/courses/${id}`, {
      method: 'DELETE',
    });
  },
};
