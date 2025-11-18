/* eslint-disable @typescript-eslint/no-explicit-any */
import { axiosInstance } from './apiInterceptors'
import {
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  CancelTokenSource,
} from 'axios'
import toast from 'react-hot-toast'

export interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  isMultipart?: boolean
  url: string
  showToast?: boolean
  responseType?: 'json' | 'blob' | 'text'
  withToken?: boolean
}

export interface ApiParams {
  endpoint: ApiEndpoint
  payloadData?: any
  id?: string | null | string[]
  params?: Record<string, any> | null
  dynamicMessage?: string | null
  cancelToken?: CancelTokenSource | null
  withoutToken?: boolean
  serverToken?: string | null
  isServer?: boolean
}

/**
 * Convert object to query string
 */
export const convertObjToQueryString = (params: Record<string, any>): string => {
  const queryString = Object.keys(params)
    .filter((key) => params[key] !== null && params[key] !== undefined)
    .map((key) => {
      const value = params[key]
      if (Array.isArray(value)) {
        return value.map((v) => `${encodeURIComponent(key)}=${encodeURIComponent(v)}`).join('&')
      }
      return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
    })
    .join('&')

  return queryString ? `?${queryString}` : ''
}

/**
 * Main API function for making HTTP requests
 */
export const api = async ({
  endpoint,
  payloadData,
  id = null,
  params = null,
  cancelToken = null,
  serverToken = null,
  isServer = false,
  withoutToken = false,
}: ApiParams) => {
  const {
    url,
    method,
    isMultipart,
    showToast,
    responseType = 'json',
    withToken = false,
  } = endpoint

  let res: AxiosResponse | null = null
  const isServerSide = typeof window === 'undefined'
  const shouldUseServerMode = isServer || isServerSide

  try {
    const headers: Record<string, string> = {
      'Content-Type': isMultipart ? 'multipart/form-data' : 'application/json',
    }

    // Add server token if provided for server-side calls
    if (shouldUseServerMode && serverToken && !withoutToken) {
      headers.Authorization = `Bearer ${serverToken}`
    }

    const requestConfig: AxiosRequestConfig = {
      method,
      headers,
      url: `${url}${id || ''}${params ? convertObjToQueryString(params) : ''}`,
      data: method !== 'GET' && payloadData ? payloadData : undefined,
      params: method === 'GET' ? payloadData : undefined,
      responseType,
      cancelToken: cancelToken ? cancelToken.token : undefined,
    }

    // For server-side calls with manual token, don't use axiosInstance (to avoid interceptor issues)
    res = shouldUseServerMode && withoutToken
      ? await axiosInstance(requestConfig)
      : await axiosInstance(requestConfig)
  } catch (err) {
    interface ErrorPayload {
      message?: string
      msg?: string
      error?: string
      // allow any other JSON-y values from the backend
      [key: string]: unknown
    }

    const error = err as AxiosError
    const errorData: ErrorPayload = (error.response?.data as ErrorPayload) ?? {
      message: 'An error occurred.',
    }

    // Define status-specific error messages
    const getStatusMessage = (status?: number): string => {
      switch (status) {
        case 400:
          return 'Bad request. Please check your input and try again.'
        case 401:
          return 'Unauthorized. Please log in again.'
        case 403:
          return 'Access forbidden. You don\'t have permission to perform this action.'
        case 404:
          return 'Resource not found. Please check the URL and try again.'
        case 422:
          return 'Validation error. Please check your input data.'
        case 500:
          return 'Internal server error. Please try again later.'
        case 502:
          return 'Bad gateway. Please try again later.'
        case 503:
          return 'Service unavailable. Please try again later.'
        default:
          return 'An error occurred. Please try again later.'
      }
    }

    const errorMessage =
      errorData.message || errorData.msg || errorData.error ||
      (typeof errorData === 'string' ? errorData : null) ||
      Object.values(errorData)
        .filter(val => typeof val === 'string' || Array.isArray(val))
        .map((val) => (Array.isArray(val) ? val.join(', ') : String(val)))
        .join(' ')

    const fallbackStatusMessage = getStatusMessage(error.response?.status)

    // Only show toast on client-side
    if (!isServer && typeof window !== 'undefined') {
      toast.error(errorMessage || fallbackStatusMessage)
    }

    return {
      error: true,
      status: error.response?.status,
      data: null,
      message: errorMessage || fallbackStatusMessage,
    }
  }

  // Show success toast for mutation operations
  if (
    !isServer &&
    typeof window !== 'undefined' &&
    res?.data &&
    !res?.data?.isError &&
    showToast &&
    (method === 'PUT' ||
      method === 'DELETE' ||
      method === 'PATCH' ||
      method === 'POST')
  ) {
    toast.success(
      res?.data?.message || res?.data?.welcome_message || 'Success'
    )
  }

  // Log response for debugging
  if (typeof window !== 'undefined' && !isServer) {
    console.log('API Response:', {
      url,
      method,
      status: res?.status,
      data: res?.data
    })
  }

  return {
    error: false,
    status: res?.status,
    data: res?.data,
    message: res?.data?.message,
  }
}

/**
 * Typed API response
 */
export interface ApiResponse<T = any> {
  error: boolean
  status?: number
  data: T | null
  message?: string
}
