// User types
export interface User {
  id: string
  email: string
  name: string
  avatar_url?: string
  trust_score: number
  is_verified: boolean
  created_at: string
  updated_at: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface RegisterData {
  name: string
  email: string
  password: string
}

export interface LoginData {
  email: string
  password: string
}

export interface OTPVerifyData {
  email: string
  otp: string
}

// Item types
export type ItemCategory =
  | 'electronics'
  | 'sports'
  | 'books'
  | 'clothing'
  | 'furniture'
  | 'vehicles'
  | 'tools'
  | 'other'

export type ItemStatus = 'available' | 'rented' | 'unavailable'

export interface Item {
  id: string
  title: string
  description: string
  category: ItemCategory
  price_per_day: number
  images: string[]
  status: ItemStatus
  owner_id: string
  owner?: User
  created_at: string
  updated_at: string
}

export interface CreateItemData {
  title: string
  description: string
  category: ItemCategory
  price_per_day: number
  images: string[]
}

export interface ItemsFilter {
  category?: ItemCategory
  min_price?: number
  max_price?: number
  status?: ItemStatus
  search?: string
  limit?: number
  offset?: number
}

// Booking types
export type BookingStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'active'
  | 'returned'
  | 'cancelled'

export interface Booking {
  id: string
  item_id: string
  item?: Item
  borrower_id: string
  borrower?: User
  owner_id: string
  owner?: User
  start_date: string
  end_date: string
  total_price: number
  status: BookingStatus
  created_at: string
  updated_at: string
}

export interface CreateBookingData {
  item_id: string
  start_date: string
  end_date: string
}

// Chat types
export interface ChatMessage {
  id: string
  conversation_id?: string
  sender_id: string
  sender?: User
  content: string
  created_at: string
  type?: 'message' | 'system'
}

export interface Conversation {
  id: string
  participant_ids: string[]
  participants?: User[]
  last_message?: ChatMessage
  updated_at: string
}

// Lost & Found types
export type ReportType = 'lost' | 'found'
export type ReportStatus = 'open' | 'claimed' | 'resolved'

export interface LostFoundReport {
  id: string
  title: string
  description: string
  type: ReportType
  location: string
  images: string[]
  status: ReportStatus
  reporter_id: string
  reporter?: User
  created_at: string
  updated_at: string
}

export interface CreateLostFoundData {
  title: string
  description: string
  type: ReportType
  location: string
  images: string[]
}

// API response types
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  limit: number
  offset: number
}

export interface ApiError {
  detail: string
  status_code?: number
}

// WebSocket message types
export interface WsIncomingMessage {
  type?: 'message' | 'ping' | 'pong' | 'error'
  data?: ChatMessage
  error?: string
  // Sometimes backend sends message directly at root level
  id?: string
  sender_id?: string
  content?: string
  created_at?: string
}
