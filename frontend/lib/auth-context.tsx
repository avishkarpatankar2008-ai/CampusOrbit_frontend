'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import { useRouter } from 'next/navigation'
import type { User, LoginData, RegisterData, OTPVerifyData, AuthResponse } from './types'
import { api } from './api'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (data: LoginData) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  verifyOTP: (data: OTPVerifyData) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const refreshUser = useCallback(async () => {
    try {
      const token = api.getToken()
      if (!token) {
        setUser(null)
        return
      }
      const userData = await api.getCurrentUser()
      setUser(userData)
    } catch {
      api.removeToken()
      setUser(null)
    }
  }, [])

  useEffect(() => {
    const initAuth = async () => {
      await refreshUser()
      setIsLoading(false)
    }
    initAuth()
  }, [refreshUser])

  const login = async (data: LoginData) => {
    const response = await api.login(data)
    api.setToken(response.access_token)
    setUser(response.user)
    router.push('/dashboard')
  }

  const register = async (data: RegisterData) => {
    const response = await api.register(data)
    // If the backend returns a token directly (no OTP step), log the user in
    if ('access_token' in response) {
      const authResp = response as AuthResponse
      api.setToken(authResp.access_token)
      setUser(authResp.user)
      router.push('/dashboard')
    } else {
      // OTP verification required
      router.push(`/verify?email=${encodeURIComponent(data.email)}`)
    }
  }

  const verifyOTP = async (data: OTPVerifyData) => {
    const response = await api.verifyOTP(data)
    api.setToken(response.access_token)
    setUser(response.user)
    router.push('/dashboard')
  }

  const logout = () => {
    api.removeToken()
    setUser(null)
    router.push('/')
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        verifyOTP,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
