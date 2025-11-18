import { ACCESS_TOKEN, REFRESH_TOKEN, USER_DATA, TOUR_COMPLETED_KEY, PAYMENT_SUCCESS_SHOWN_KEY } from '@/constants/appConstants'

/**
 * Create a cookie with the given name and value
 */
export const createCookie = (name: string, value: string, days: number = 7): void => {
  if (typeof window === 'undefined') return

  const expires = new Date()
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000)
  
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Strict`
}

/**
 * Get cookie value by name
 */
export const getCookieValue = (name: string): string | null => {
  if (typeof window === 'undefined') return null

  const nameEQ = `${name}=`
  const cookies = document.cookie.split(';')
  
  for (let i = 0; i < cookies.length; i++) {
    let cookie = cookies[i]
    while (cookie.charAt(0) === ' ') {
      cookie = cookie.substring(1, cookie.length)
    }
    if (cookie.indexOf(nameEQ) === 0) {
      return cookie.substring(nameEQ.length, cookie.length)
    }
  }
  
  return null
}

/**
 * Delete a cookie by name
 */
export const deleteCookie = (name: string): void => {
  if (typeof window === 'undefined') return

  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`
}

/**
 * Clear all authentication-related tokens and data
 */
export const clearAuthTokens = (): void => {
  if (typeof window === 'undefined') return

  // Delete cookies
  deleteCookie(ACCESS_TOKEN)
  deleteCookie(REFRESH_TOKEN)
  deleteCookie(USER_DATA)
  
  // Clear localStorage
  localStorage.removeItem(ACCESS_TOKEN)
  localStorage.removeItem(REFRESH_TOKEN)
  localStorage.removeItem(USER_DATA)
  localStorage.removeItem(TOUR_COMPLETED_KEY)
  localStorage.removeItem(PAYMENT_SUCCESS_SHOWN_KEY)
}

/**
 * Store authentication tokens in both cookies and localStorage
 */
export const storeAuthTokens = (accessToken: string, refreshToken: string): void => {
  if (typeof window === 'undefined') return
  
  // Store in localStorage first
  localStorage.setItem(ACCESS_TOKEN, accessToken)
  localStorage.setItem(REFRESH_TOKEN, refreshToken)
  
  // Store in cookies (more secure, httpOnly in production)
  createCookie(ACCESS_TOKEN, accessToken, 7)
  createCookie(REFRESH_TOKEN, refreshToken, 30)
}

/**
 * Get stored authentication tokens
 */
export const getAuthTokens = (): { accessToken: string | null; refreshToken: string | null } => {
  if (typeof window === 'undefined') {
    return { accessToken: null, refreshToken: null }
  }

  return {
    accessToken: getCookieValue(ACCESS_TOKEN) || localStorage.getItem(ACCESS_TOKEN),
    refreshToken: getCookieValue(REFRESH_TOKEN) || localStorage.getItem(REFRESH_TOKEN),
  }
}

/**
 * Store user data
 */
export const storeUserData = (userData: any): void => {
  if (typeof window === 'undefined') return

  const userDataStr = JSON.stringify(userData)
  localStorage.setItem(USER_DATA, userDataStr)
  createCookie(USER_DATA, userDataStr, 7)
}

/**
 * Get stored user data
 */
export const getUserData = (): any | null => {
  if (typeof window === 'undefined') return null

  const userDataStr = localStorage.getItem(USER_DATA) || getCookieValue(USER_DATA)
  
  if (!userDataStr) return null
  
  try {
    return JSON.parse(userDataStr)
  } catch (error) {
    console.error('Error parsing user data:', error)
    return null
  }
}
