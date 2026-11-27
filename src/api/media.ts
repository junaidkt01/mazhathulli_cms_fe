import { apiClient } from './client';

export type UploadFolder = 'books' | 'droplet' | 'magazine' | 'courses' | 'awards' | 'general';

export interface UploadResponse {
  status: string;
  url: string;
  path: string;
  fileName: string;
  folder: string;
}

export const mediaApi = {
  upload: (file: File, folder: UploadFolder = 'general') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    return apiClient<UploadResponse>('/admin/media/upload', {
      method: 'POST',
      body: formData,
    });
  },
};
