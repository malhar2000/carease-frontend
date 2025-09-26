/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { AxiosRequestConfig, AxiosResponse, AxiosError, CancelTokenSource } from 'axios';
import { toast } from 'react-hot-toast';
import axiosInstance from '@/api-service/apiInterceptors';
import { BASE_URL, ACCESS_TOKEN } from '@/constants/appConstants';
import { convertObjToQueryString } from '@/utils/utils';

export interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  isMultipart?: boolean;
  url: string;
  showToast?: boolean;
  responseType?: 'json' | 'blob' | 'text';
  withToken?: boolean;
}

export interface ApiParams {
  endpoint: ApiEndpoint;
  payloadData?: any;
  id?: string | null | string[];
  params?: Record<string, any> | null;
  dynamicMessage?: string | null;
  cancelToken?: CancelTokenSource | null;
  withoutToken?: boolean;
  serverToken?: string | null;
}

// Main API function
export const api = async ({
  endpoint,
  payloadData,
  id = null,
  params = null,
  cancelToken = null,
  serverToken = null
}: ApiParams) => {
  const { url, method, isMultipart, showToast, responseType, withToken = false } = endpoint;

  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || BASE_URL;
  let res: AxiosResponse | null = null;
  const isServer = typeof window === 'undefined';

  try {
    const headers: Record<string, string> = {
      'Content-Type': isMultipart ? 'multipart/form-data' : 'application/json'
      // "ngrok-skip-browser-warning": "true", // need to add permission for custom cor headers in backend
    };

    // Add server token for server-side requests
    if (isServer && serverToken && withToken) {
      headers.Authorization = `Bearer ${serverToken}`;
    }

    const requestConfig: AxiosRequestConfig = {
      method,
      headers,
      url: `${baseUrl}${url}${id || ''}${params ? convertObjToQueryString(params) : ''}`,
      data: method !== 'GET' && payloadData ? payloadData : undefined,
      params: method === 'GET' ? payloadData : undefined,
      responseType,
      cancelToken: cancelToken ? cancelToken.token : undefined
    };

    // Use axiosInstance for client-side requests (with interceptors)
    // Use regular axios for server-side requests
    res = isServer ? await axios(requestConfig) : await axiosInstance(requestConfig);
  } catch (err) {
    const error = err as AxiosError;

    // For server-side requests, we need to handle errors manually
    // For client-side requests, the interceptor handles most error cases
    if (isServer) {
      interface ErrorPayload {
        message?: string;
        msg?: string;
        [key: string]: unknown;
      }

      const errorData: ErrorPayload = (error.response?.data as ErrorPayload) ?? {
        message: 'An error occurred.'
      };

      const errorMessage =
        typeof errorData.message === 'string'
          ? errorData.message
          : Object.values(errorData)
              .map(val => (Array.isArray(val) ? val.join(', ') : String(val)))
              .join(' ');

      return {
        error: true,
        status: error.response?.status,
        data: null,
        message: errorMessage
      };
    }

    // For client-side requests, the interceptor handles error display
    // Just return the error structure
    return {
      error: true,
      status: error.response?.status,
      data: null,
      message: error.message || 'An error occurred'
    };
  }

  if (
    !isServer &&
    res?.data &&
    !res?.data?.isError &&
    showToast &&
    (method === 'PUT' || method === 'DELETE' || method === 'PATCH' || method === 'POST')
  ) {
    toast.success(res?.data?.message || res?.data?.welcome_message || 'Success');
  }

  return {
    error: false,
    status: res?.status,
    data: res?.data,
    message: res?.data?.message
  };
};
