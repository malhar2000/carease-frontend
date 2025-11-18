import { apiUrls } from '@/constants/apiUrls'
import {
  ACCESS_TOKEN,
  REFRESH_TOKEN,
  TOUR_COMPLETED_KEY,
  PAYMENT_SUCCESS_SHOWN_KEY,
  TOKEN_EXPIRY_BUFFER,
  REFRESH_TOKEN_TIMEOUT,
} from '@/constants/appConstants'
import { clearAuthTokens, getCookieValue, createCookie, getAuthTokens } from '@/utils/cookies'
import axios, {
  InternalAxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from 'axios'

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL

// Create axios instance
export const axiosInstance = axios.create({
  baseURL: baseUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

let isRefreshing = false
let refreshQueue: Array<{
  resolve: (token: string) => void
  reject: (error: any) => void
}> = []

/**
 * Check if JWT token is expired
 */
const isTokenExpired = (): boolean => {
  try {
    const { accessToken } = getAuthTokens()
    if (!accessToken) return true

    // Safely decode JWT token
    const parts = accessToken.split('.')
    if (parts.length !== 3) return true

    const payload = JSON.parse(atob(parts[1]))
    if (!payload.exp) return true

    const expirationTime = payload.exp * 1000
    // Add buffer time before actual expiration
    return Date.now() >= expirationTime - TOKEN_EXPIRY_BUFFER
  } catch (error) {
    console.error('Error checking token expiry:', error)
    return true
  }
}

/**
 * Validate JWT token format
 */
const isValidJWT = (token: string): boolean => {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return false

    // Validate each part can be base64 decoded
    JSON.parse(atob(parts[1])) // payload

    // Check if token has expiration time
    const payload = JSON.parse(atob(parts[1]))
    return typeof payload.exp === 'number' && payload.exp > 0
  } catch (error) {
    return false
  }
}

/**
 * Store tokens atomically in both cookies and localStorage
 */
const storeTokensAtomically = async (
  accessToken: string,
  refreshToken?: string
): Promise<void> => {
  try {
    // Store in cookies first (more secure)
    createCookie(ACCESS_TOKEN, accessToken, 7)
    if (refreshToken) {
      createCookie(REFRESH_TOKEN, refreshToken, 30)
    }

    // Then store in localStorage as backup
    if (typeof window !== 'undefined') {
      localStorage.setItem(ACCESS_TOKEN, accessToken)
      if (refreshToken) {
        localStorage.setItem(REFRESH_TOKEN, refreshToken)
      }
    }
  } catch (error) {
    console.error('Failed to store tokens:', error)
    throw new Error('Token storage failed')
  }
}

/**
 * Clear tokens atomically from both cookies and localStorage
 */
const clearTokensAtomically = async (): Promise<void> => {
  try {
    // Clear from cookies
    clearAuthTokens()

    // Clear from localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem(ACCESS_TOKEN)
      localStorage.removeItem(REFRESH_TOKEN)
      localStorage.removeItem(TOUR_COMPLETED_KEY)
      localStorage.removeItem(PAYMENT_SUCCESS_SHOWN_KEY)
    }
  } catch (error) {
    console.error('Failed to clear tokens:', error)
  }
}

/**
 * Handle authentication failure
 */
const handleAuthFailure = async () => {
  console.log('Handling auth failure')
  await clearTokensAtomically()

  // Only redirect if we're in a browser environment
  if (typeof window !== 'undefined') {
    window.location.replace(`${window.location.origin}/login`)
  }
}

/**
 * Refresh the access token using the refresh token
 */
const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const { refreshToken } = getAuthTokens()
    if (!refreshToken) {
      throw new Error('No refresh token available')
    }

    // Create a fresh axios instance to avoid interceptor loops
    const refreshAxios = axios.create({
      baseURL: baseUrl,
      timeout: REFRESH_TOKEN_TIMEOUT,
    })

    const response: AxiosResponse<{
      access_token: string
      refresh_token?: string
    }> = await refreshAxios.post(apiUrls.GET_REFRESH_TOKEN_URL, {
      refresh: refreshToken,
    })

    if (response.status === 200) {
      const newAccessToken = response?.data?.access_token
      const newRefreshToken = response?.data?.refresh_token

      if (!newAccessToken) {
        throw new Error('Invalid response: missing access token')
      }

      // Validate the new access token is a proper JWT
      if (!isValidJWT(newAccessToken)) {
        throw new Error('Invalid access token format received')
      }

      // Validate refresh token if provided
      if (newRefreshToken && !isValidJWT(newRefreshToken)) {
        throw new Error('Invalid refresh token format received')
      }

      // Store tokens consistently and atomically
      await storeTokensAtomically(newAccessToken, newRefreshToken)

      return newAccessToken
    }

    throw new Error(`Unexpected response status: ${response.status}`)
  } catch (error: any) {
    console.error('Token refresh failed:', error)

    // Handle specific error types
    if (error.code === 'ECONNABORTED') {
      console.error('Token refresh timed out')
    } else if (error.response?.status === 401) {
      console.error('Refresh token is invalid or expired')
    } else if (error.response?.status >= 500) {
      console.error('Server error during token refresh')
    }

    // Clear invalid tokens only on auth errors
    if (
      error.response?.status === 401 ||
      error.message.includes('No refresh token')
    ) {
      await clearTokensAtomically()
    }

    return null
  }
}

/**
 * Request interceptor - Handles token attachment and refresh
 */
axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const { accessToken, refreshToken } = getAuthTokens()

    // If we have tokens and access token is expired, refresh it
    if (accessToken && refreshToken && isTokenExpired()) {
      if (!isRefreshing) {
        isRefreshing = true

        try {
          const newAccessToken = await refreshAccessToken()
          if (newAccessToken) {
            config.headers.set('Authorization', `Bearer ${newAccessToken}`)

            // Process all queued requests with new token
            refreshQueue.forEach(({ resolve }) => resolve(newAccessToken))
            refreshQueue = []
          } else {
            // Refresh failed, reject all queued requests
            refreshQueue.forEach(({ reject }) =>
              reject(new Error('Token refresh failed'))
            )
            refreshQueue = []

            await handleAuthFailure()
            return Promise.reject(new Error('Authentication failed'))
          }
        } catch (error) {
          // Handle refresh error
          refreshQueue.forEach(({ reject }) => reject(error))
          refreshQueue = []
          await handleAuthFailure()
          return Promise.reject(error)
        } finally {
          isRefreshing = false
        }
      } else {
        // If refresh is in progress, queue the request
        return new Promise<InternalAxiosRequestConfig>((resolve, reject) => {
          refreshQueue.push({
            resolve: (token: string) => {
              config.headers.set('Authorization', `Bearer ${token}`)
              resolve(config)
            },
            reject: (error: any) => reject(error),
          })

          // Add timeout for queued requests (5 seconds)
          setTimeout(() => {
            reject(new Error('Token refresh timeout'))
          }, 5000)
        })
      }
    } else if (accessToken && !isTokenExpired()) {
      // Token is valid, add to headers
      config.headers.set('Authorization', `Bearer ${accessToken}`)
      console.log('Added Authorization header to request:', config.url)
    } else {
      console.warn('No valid token found for request:', config.url)
      console.log('Token state:', { 
        hasAccessToken: !!accessToken, 
        hasRefreshToken: !!refreshToken,
        isExpired: accessToken ? isTokenExpired() : 'no token'
      })
    }

    return config
  },
  (error) => Promise.reject(error)
)

/**
 * Response interceptor - Handles 401 errors and token refresh
 */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean
    }

    // Handle 401 errors with token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      const { refreshToken } = getAuthTokens()

      if (refreshToken && !isRefreshing) {
        try {
          const newAccessToken = await refreshAccessToken()
          if (newAccessToken) {
            originalRequest.headers.set(
              'Authorization',
              `Bearer ${newAccessToken}`
            )
            return axiosInstance(originalRequest)
          }
        } catch (refreshError) {
          await handleAuthFailure()
          return Promise.reject(refreshError)
        }
      }

      await handleAuthFailure()
    }

    return Promise.reject(error)
  }
)
