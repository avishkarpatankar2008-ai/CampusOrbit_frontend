import type {
  User,
  AuthResponse,
  RegisterData,
  LoginData,
  OTPVerifyData,
  Item,
  CreateItemData,
  ItemsFilter,
  Booking,
  CreateBookingData,
  BookingStatus,
  Conversation,
  ChatMessage,
  LostFoundReport,
  CreateLostFoundData,
  PaginatedResponse,
  ApiError,
} from './types'

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

class ApiClient {
  getToken(): string | null {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('access_token')
  }

  setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', token)
    }
  }

  removeToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token')
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken()

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    })

    if (!response.ok) {
      let errorDetail = `Request failed with status ${response.status}`
      try {
        const error: ApiError = await response.json()
        errorDetail = error.detail || errorDetail
      } catch {
        // ignore JSON parse error, use default message
      }
      throw new Error(errorDetail)
    }

    const text = await response.text()
    if (!text) return {} as T
    return JSON.parse(text) as T
  }

  // ─── Auth ────────────────────────────────────────────────────────────────

  async register(data: RegisterData): Promise<{ message: string } | AuthResponse> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async login(data: LoginData): Promise<AuthResponse> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async verifyOTP(data: OTPVerifyData): Promise<AuthResponse> {
    return this.request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async resendOTP(email: string): Promise<{ message: string }> {
    return this.request('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  }

  async getCurrentUser(): Promise<User> {
    return this.request('/auth/me')
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    return this.request('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  // ─── Items ───────────────────────────────────────────────────────────────

  /**
   * GET /items — returns either PaginatedResponse<Item> OR Item[] depending
   * on the backend implementation. We normalise to always return
   * PaginatedResponse<Item> so pages can use `data.items`.
   */
  async getItems(filters?: ItemsFilter): Promise<PaginatedResponse<Item>> {
    const params = new URLSearchParams()
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value))
        }
      })
    }
    const query = params.toString()
    const raw = await this.request<PaginatedResponse<Item> | Item[]>(
      `/items${query ? `?${query}` : ''}`
    )
    // Normalise array response
    if (Array.isArray(raw)) {
      return { items: raw, total: raw.length, limit: raw.length, offset: 0 }
    }
    return raw
  }

  async getItem(id: string): Promise<Item> {
    return this.request(`/items/${id}`)
  }

  async createItem(data: CreateItemData): Promise<Item> {
    return this.request('/items', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateItem(id: string, data: Partial<CreateItemData>): Promise<Item> {
    return this.request(`/items/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  async deleteItem(id: string): Promise<void> {
    return this.request(`/items/${id}`, { method: 'DELETE' })
  }

  async getMyItems(): Promise<Item[]> {
    const raw = await this.request<Item[] | PaginatedResponse<Item>>('/items/my')
    if (Array.isArray(raw)) return raw
    return raw.items
  }

  // ─── Bookings ────────────────────────────────────────────────────────────

  async getBookings(status?: BookingStatus): Promise<Booking[]> {
    const query = status ? `?status=${status}` : ''
    const raw = await this.request<Booking[] | PaginatedResponse<Booking>>(
      `/bookings${query}`
    )
    if (Array.isArray(raw)) return raw
    return raw.items
  }

  async getBooking(id: string): Promise<Booking> {
    return this.request(`/bookings/${id}`)
  }

  async createBooking(data: CreateBookingData): Promise<Booking> {
    return this.request('/bookings', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateBookingStatus(id: string, status: BookingStatus): Promise<Booking> {
    return this.request(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
  }

  async cancelBooking(id: string): Promise<Booking> {
    return this.updateBookingStatus(id, 'cancelled')
  }

  // ─── Chat / Conversations ────────────────────────────────────────────────

  async getConversations(): Promise<Conversation[]> {
    const raw = await this.request<Conversation[] | PaginatedResponse<Conversation>>(
      '/chat/conversations'
    )
    if (Array.isArray(raw)) return raw
    return raw.items
  }

  async getMessages(conversationId: string): Promise<ChatMessage[]> {
    const raw = await this.request<ChatMessage[] | PaginatedResponse<ChatMessage>>(
      `/chat/conversations/${conversationId}/messages`
    )
    if (Array.isArray(raw)) return raw
    return raw.items
  }

  async sendMessage(conversationId: string, content: string): Promise<ChatMessage> {
    return this.request(`/chat/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    })
  }

  async startConversation(userId: string): Promise<Conversation> {
    return this.request('/chat/conversations', {
      method: 'POST',
      body: JSON.stringify({ participant_id: userId }),
    })
  }

  /** Build the WebSocket URL with the auth token as a query param */
  getWebSocketUrl(): string {
    const token = this.getToken()
    if (!token) throw new Error('No auth token available for WebSocket')
    // Convert http(s) → ws(s) and strip /api suffix
    const wsBase = API_BASE_URL.replace(/^http/, 'ws').replace(/\/api$/, '')
    return `${wsBase}/api/chat/ws?token=${token}`
  }

  // ─── Lost & Found ────────────────────────────────────────────────────────

  async getLostFoundReports(): Promise<LostFoundReport[]> {
    const raw = await this.request<LostFoundReport[] | PaginatedResponse<LostFoundReport>>(
      '/lost-found'
    )
    if (Array.isArray(raw)) return raw
    return raw.items
  }

  async getLostFoundReport(id: string): Promise<LostFoundReport> {
    return this.request(`/lost-found/${id}`)
  }

  async createLostFoundReport(data: CreateLostFoundData): Promise<LostFoundReport> {
    return this.request('/lost-found', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateLostFoundReport(
    id: string,
    data: Partial<CreateLostFoundData>
  ): Promise<LostFoundReport> {
    return this.request(`/lost-found/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  async resolveLostFoundReport(id: string): Promise<LostFoundReport> {
    return this.request(`/lost-found/${id}/resolve`, { method: 'POST' })
  }
}

export const api = new ApiClient()
