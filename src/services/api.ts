import { Book, DropletProduct, Order, Article, Course, Enquiry, AdminUser } from '../types';

const API_BASE = 'https://graceful-powderblue-viper-50.hostingersite.com/api/v1';
// const API_BASE = 'http://localhost:8000/api/v1';

const getHeaders = () => {
  const token = localStorage.getItem('mazhathulli_cms_token');
  return {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Authentication
  login: async (email: string, password: string): Promise<{ token: string; user: AdminUser }> => {
    const res = await fetch(`${API_BASE}/admin/login`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || 'Invalid login credentials');
    }

    return json.data;
  },

  logout: async (): Promise<void> => {
    try {
      await fetch(`${API_BASE}/admin/logout`, {
        method: 'POST',
        headers: getHeaders(),
      });
    } catch (e) {
      console.error('Logout error:', e);
    }
  },

  // Media / File Upload
  uploadMedia: async (file: File): Promise<{ url: string; path: string }> => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('mazhathulli_cms_token');
    const res = await fetch(`${API_BASE}/admin/media/upload`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || 'Image upload failed');
    }
    return json;
  },

  // Dashboard Stats
  getDashboard: async (): Promise<any> => {
    const res = await fetch(`${API_BASE}/admin/dashboard`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Failed to load dashboard: ${res.statusText}`);
    }
    const json = await res.json();
    return json.data;
  },

  // Books
  getBooks: async (): Promise<Book[]> => {
    const res = await fetch(`${API_BASE}/admin/books`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Failed to load books: ${res.statusText}`);
    }
    const json = await res.json();
    return json.data || [];
  },

  saveBook: async (book: Partial<Book>): Promise<Book> => {
    const isEdit = !!book.id && typeof book.id === 'number';
    const url = isEdit ? `${API_BASE}/admin/books/${book.id}` : `${API_BASE}/admin/books`;
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: getHeaders(),
      body: JSON.stringify(book),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || 'Failed to save book');
    }
    return json.data;
  },

  deleteBook: async (id: string | number): Promise<void> => {
    const res = await fetch(`${API_BASE}/admin/books/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to delete book');
    }
  },

  // Orders
  getOrders: async (status?: string): Promise<Order[]> => {
    const url = status && status !== 'all' 
      ? `${API_BASE}/admin/orders?status=${status}` 
      : `${API_BASE}/admin/orders`;

    const res = await fetch(url, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Failed to load orders: ${res.statusText}`);
    }
    const json = await res.json();
    return json.data || [];
  },

  updateOrderStatus: async (id: number, status: Order['order_status']): Promise<void> => {
    const res = await fetch(`${API_BASE}/admin/orders/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ order_status: status }),
    });
    if (!res.ok) {
      throw new Error('Failed to update order status');
    }
  },

  // Droplet Store
  getDropletProducts: async (category?: string, search?: string): Promise<DropletProduct[]> => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (search) params.append('search', search);

    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`${API_BASE}/admin/droplet-products${qs}`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Failed to load products: ${res.statusText}`);
    }
    const json = await res.json();
    return json.data || [];
  },

  saveDropletProduct: async (product: Partial<DropletProduct>): Promise<DropletProduct> => {
    const isEdit = !!product.id && typeof product.id === 'number';
    const url = isEdit ? `${API_BASE}/admin/droplet-products/${product.id}` : `${API_BASE}/admin/droplet-products`;
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: getHeaders(),
      body: JSON.stringify(product),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || 'Failed to save product');
    }
    return json.data;
  },

  deleteDropletProduct: async (id: string | number): Promise<void> => {
    const res = await fetch(`${API_BASE}/admin/droplet-products/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to delete product');
    }
  },

  // Web Magazine / Articles
  getArticles: async (category?: string): Promise<Article[]> => {
    const url = category && category !== 'All' 
      ? `${API_BASE}/admin/articles?category=${category}` 
      : `${API_BASE}/admin/articles`;

    const res = await fetch(url, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Failed to load articles: ${res.statusText}`);
    }
    const json = await res.json();
    return json.data || [];
  },

  // Courses
  getCourses: async (): Promise<Course[]> => {
    const res = await fetch(`${API_BASE}/admin/courses`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Failed to load courses: ${res.statusText}`);
    }
    const json = await res.json();
    return json.data || [];
  },

  // Awards
  getAwards: async (): Promise<any[]> => {
    const res = await fetch(`${API_BASE}/admin/awards`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Failed to load awards: ${res.statusText}`);
    }
    const json = await res.json();
    return json.data || [];
  },

  // Enquiries
  getEnquiries: async (): Promise<Enquiry[]> => {
    const res = await fetch(`${API_BASE}/admin/enquiries`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Failed to load enquiries: ${res.statusText}`);
    }
    const json = await res.json();
    return json.data || [];
  },

  markEnquiryRead: async (id: number): Promise<void> => {
    const res = await fetch(`${API_BASE}/admin/enquiries/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status: 'read' }),
    });
    if (!res.ok) {
      throw new Error('Failed to update enquiry status');
    }
  }
};
