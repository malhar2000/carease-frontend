/* eslint-disable @typescript-eslint/no-unused-vars */

// Authentication URLs
export const AUTH_URLS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  REFRESH_TOKEN: '/auth/refresh',
  VERIFY_EMAIL: '/auth/verify-email',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
} as const

// User URLs
export const USER_URLS = {
  PROFILE: '/users/profile',
  UPDATE_PROFILE: '/users/profile',
  GET_BY_ID: (id: string) => `/users/${id}`,
  LIST: '/users/',
} as const

// Vehicle URLs
export const VEHICLE_URLS = {
  LIST: '/vehicles/',
  CREATE: '/vehicles/',
  GET_BY_ID: (id: string) => `/vehicles/${id}`,
  UPDATE: (id: string) => `/vehicles/${id}`,
  DELETE: (id: string) => `/vehicles/${id}`,
  GET_BY_USER: (userId: string) => `/vehicles/user/${userId}`,
} as const

// Service URLs
export const SERVICE_URLS = {
  LIST: '/services',
  CREATE: '/services',
  GET_BY_ID: (id: string) => `/services/${id}`,
  UPDATE: (id: string) => `/services/${id}`,
  DELETE: (id: string) => `/services/${id}`,
} as const

// Shop URLs
export const SHOP_URLS = {
  LIST: '/shops/',
  CREATE: '/shops/',
  GET_BY_ID: (id: string) => `/shops/${id}`,
  UPDATE: (id: string) => `/shops/${id}`,
  DELETE: (id: string) => `/shops/${id}`,
  UPLOAD_FILES: (shopId: string) => `/shops/${shopId}/files`,
  GET_FILES: (shopId: string) => `/shops/${shopId}/files`,
} as const

// Shop Service URLs
export const SHOP_SERVICE_URLS = {
  ADD_SERVICES: '/shopservices',
  GET_BY_SHOP: (shopId: string) => `/shopservices/${shopId}`,
  GET_BY_ID: (id: string) => `/shopservices/${id}`,
  UPDATE: (id: string) => `/shopservices/${id}`,
  DELETE: (id: string) => `/shopservices/${id}`,
} as const

// Shop User URLs
export const SHOP_USER_URLS = {
  CREATE: '/shop-users',
  GET_BY_SHOP: (shopId: string) => `/shop-users/shop/${shopId}`,
  GET_BY_ID: (id: string) => `/shop-users/${id}`,
  UPDATE: (id: string) => `/shop-users/${id}`,
  DELETE: (id: string) => `/shop-users/${id}`,
} as const

// User Service Request URLs
export const USER_SERVICE_REQUEST_URLS = {
  LIST: '/user-service-requests',
  CREATE: '/user-service-requests',
  CREATE_WITH_ITEMS: '/user-service-requests/with-items',
  GET_BY_ID: (id: string) => `/user-service-requests/${id}`,
  GET_BY_USER: (userId: string) => `/user-service-requests/user/${userId}`,
  UPDATE: (id: string) => `/user-service-requests/${id}`,
  DELETE: (id: string) => `/user-service-requests/${id}`,
  UPLOAD_FILES: (requestId: string) => `/user-service-requests/${requestId}/files`,
  GET_FILES: (requestId: string) => `/user-service-requests/${requestId}/files`,
} as const

// Request Item URLs
export const REQUEST_ITEM_URLS = {
  CREATE: '/request-items',
  GET_BY_REQUEST: (requestId: string) => `/request-items/request/${requestId}`,
  GET_BY_ID: (id: string) => `/request-items/${id}`,
  UPDATE: (id: string) => `/request-items/${id}`,
  DELETE: (id: string) => `/request-items/${id}`,
} as const

// Shop Quotation URLs
export const SHOP_QUOTATION_URLS = {
  LIST: '/shop-quotations',
  CREATE: '/shop-quotations',
  GET_BY_ID: (id: string) => `/shop-quotations/${id}`,
  GET_FOR_USER: (userId: string) => `/shop-quotations/for-user/${userId}`,
  UPDATE: (id: string) => `/shop-quotations/${id}`,
  DELETE: (id: string) => `/shop-quotations/${id}`,
  ACCEPT: (quotationId: string) => `/shop-quotations/accept/${quotationId}`,
  UPDATE_SUGGESTED_ITEM: (itemId: string) => `/shop-quotations/suggested/${itemId}`,
} as const

// Quotation Item URLs
export const QUOTATION_ITEM_URLS = {
  CREATE: '/quotation-items',
  GET_BY_QUOTATION: (quotationId: string) => `/quotation-items/quotation/${quotationId}`,
  GET_BY_ID: (id: string) => `/quotation-items/${id}`,
  UPDATE: (id: string) => `/quotation-items/${id}`,
  DELETE: (id: string) => `/quotation-items/${id}`,
} as const

// Shop User Service Request URLs
export const SHOP_USER_SERVICE_REQUEST_URLS = {
  GET_BY_SHOP: (shopId: string) => `/shop-user-service-requests/by-shop/${shopId}`,
  GET_BY_ID: (id: string, withDetails = true) =>
    `/shop-user-service-requests/${id}?details=${withDetails ? '1' : '0'}`,
} as const

// Notification URLs
export const NOTIFICATION_URLS = {
  GET_NOTIFICATIONS: (recipientType: 'shop' | 'user') =>
    `/notifications?recipient_type=${recipientType}`,
  MARK_AS_READ: (id: string) => `/notifications/${id}/read`,
  DELETE: (id: string) => `/notifications/${id}`,
} as const

// Consolidated export for easy import
export const apiUrls = {
  ...AUTH_URLS,
  GET_REFRESH_TOKEN_URL: AUTH_URLS.REFRESH_TOKEN,
  // Legacy support - you can add more consolidated paths here if needed
} as const
