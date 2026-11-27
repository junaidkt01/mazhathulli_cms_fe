export interface Book {
  id: string | number;
  slug: string;
  title: string;
  author: string;
  category: string;
  cover: string;
  price?: number;
  paperback_price?: number;
  ebook_price?: number;
  original_price?: number;
  ebook_url?: string;
  language?: string;
  pages?: number;
  isbn?: string;
  published_date?: string;
  is_featured?: boolean;
  is_bestseller?: boolean;
  stock_quantity?: number;
  summary?: string;
  description?: string;
}

export interface DropletProduct {
  id: string | number;
  slug: string;
  title: string;
  category: 'Books' | 'Frames' | 'Gifts' | string;
  price: number;
  image: string;
  badge?: string;
  stock?: number;
  short_info?: string;
  description?: string;
  is_featured?: boolean;
  stock_quantity?: number;
  specs?: { label: string; value: string }[];
}

export interface OrderItem {
  id?: number;
  item_id: string;
  title: string;
  author?: string;
  cover?: string;
  price: number;
  quantity: number;
  total: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  address: string;
  city: string;
  pincode: string;
  notes?: string;
  subtotal: number;
  delivery_charge: number;
  total_amount: number;
  payment_method: string;
  payment_status: 'pending' | 'paid' | 'failed';
  order_status: 'new' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
  items: OrderItem[];
}

export interface Article {
  id: string | number;
  slug: string;
  title: string;
  category: string;
  cover_image: string;
  author_name: string;
  author_bio?: string;
  published_date: string;
  read_time: string;
  excerpt: string;
  content: string;
  is_featured: boolean;
  status: 'draft' | 'published';
}

export interface Course {
  id: string | number;
  slug?: string;
  title: string;
  category: string;
  level?: string;
  duration?: string;
  mode?: string;
  language?: string;
  price: number;
  schedule?: string;
  instructor_name: string;
  instructor_role?: string;
  instructor_bio?: string;
  instructor_avatar?: string;
  is_featured?: boolean;
  description?: string;
  status?: string;
}

export interface Enquiry {
  id: number;
  name: string;
  phone: string;
  email?: string;
  type: 'general' | 'publishing' | 'course' | 'order';
  subject?: string;
  message: string;
  status: 'unread' | 'read' | 'replied' | 'archived';
  created_at: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface AwardWinner {
  id?: number;
  award_edition_id?: number;
  category: string;
  book_title?: string;
  author_name: string;
  citation?: string;
  cash_prize?: number;
  photo?: string;
}

export interface AwardEdition {
  id: number;
  year: number | string;
  theme: string;
  description?: string;
  ceremony_date?: string;
  venue?: string;
  cover_image?: string;
  status?: string;
  winners?: AwardWinner[];
}


export interface AwardWinner {
  id?: number;
  award_edition_id?: number;
  category: string;
  book_title?: string;
  author_name: string;
  citation?: string;
  cash_prize?: number;
  photo?: string;
}

export interface AwardEdition {
  id: number;
  year: number | string;
  theme: string;
  description?: string;
  ceremony_date?: string;
  venue?: string;
  cover_image?: string;
  status?: string;
  winners?: AwardWinner[];
}


export interface AwardWinner {
  id?: number;
  award_edition_id?: number;
  category: string;
  book_title?: string;
  author_name: string;
  citation?: string;
  cash_prize?: number;
  photo?: string;
}

export interface AwardEdition {
  id: number;
  year: number | string;
  theme: string;
  description?: string;
  ceremony_date?: string;
  venue?: string;
  cover_image?: string;
  status?: string;
  winners?: AwardWinner[];
}

