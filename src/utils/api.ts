/* eslint-disable @typescript-eslint/no-explicit-any */
import { api, ApiResponse } from './apiClient'
import {
  AUTH_URLS,
  USER_URLS,
  VEHICLE_URLS,
  SERVICE_URLS,
  SHOP_URLS,
  SHOP_SERVICE_URLS,
  SHOP_USER_URLS,
  USER_SERVICE_REQUEST_URLS,
  REQUEST_ITEM_URLS,
  SHOP_QUOTATION_URLS,
  QUOTATION_ITEM_URLS,
  SHOP_USER_SERVICE_REQUEST_URLS,
  NOTIFICATION_URLS,
} from '@/constants/apiUrls'
import type {
  User,
  LoginResponse,
  Vehicle,
  CreateVehicleData,
  Service,
  Shop,
  ShopService,
  UserServiceRequest,
  RequestItem,
  Quotation,
  QuotationItem,
  ShopUser,
} from '@/types/api.types'

// ==================== AUTHENTICATION APIs ====================

export const authAPI = {
  login: (email: string, password: string): Promise<ApiResponse<LoginResponse>> =>
    api({
      endpoint: {
        method: 'POST',
        url: AUTH_URLS.LOGIN,
        showToast: false,
      },
      payloadData: { username: email, password },
      withoutToken: true,
    }),

  register: (data: {
    email: string
    password: string
    first_name: string
    last_name: string
    role?: 'user' | 'shop_owner'
  }): Promise<ApiResponse<LoginResponse>> =>
    api({
      endpoint: {
        method: 'POST',
        url: AUTH_URLS.REGISTER,
        showToast: true,
      },
      payloadData: data,
      withoutToken: true,
    }),

  logout: (): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'POST',
        url: AUTH_URLS.LOGOUT,
        showToast: true,
      },
    }),
}

// ==================== USER APIs ====================

export const userAPI = {
  getProfile: (): Promise<ApiResponse<User>> =>
    api({
      endpoint: {
        method: 'GET',
        url: USER_URLS.PROFILE,
      },
    }),

  updateProfile: (data: Partial<User>): Promise<ApiResponse<User>> =>
    api({
      endpoint: {
        method: 'PUT',
        url: USER_URLS.UPDATE_PROFILE,
        showToast: true,
      },
      payloadData: data,
    }),

  getById: (id: string): Promise<ApiResponse<User>> =>
    api({
      endpoint: {
        method: 'GET',
        url: USER_URLS.GET_BY_ID(id),
      },
    }),

  list: (): Promise<ApiResponse<User[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: USER_URLS.LIST,
      },
    }),
}

// ==================== VEHICLE APIs ====================

export const vehicleAPI = {
  list: (): Promise<ApiResponse<Vehicle[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: VEHICLE_URLS.LIST,
      },
    }),

  create: (data: CreateVehicleData): Promise<ApiResponse<Vehicle>> =>
    api({
      endpoint: {
        method: 'POST',
        url: VEHICLE_URLS.CREATE,
        showToast: true,
      },
      payloadData: data,
    }),

  getById: (id: string): Promise<ApiResponse<Vehicle>> =>
    api({
      endpoint: {
        method: 'GET',
        url: VEHICLE_URLS.GET_BY_ID(id),
      },
    }),

  update: (id: string, data: Partial<CreateVehicleData>): Promise<ApiResponse<Vehicle>> =>
    api({
      endpoint: {
        method: 'PUT',
        url: VEHICLE_URLS.UPDATE(id),
        showToast: true,
      },
      payloadData: data,
    }),

  delete: (id: string): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'DELETE',
        url: VEHICLE_URLS.DELETE(id),
        showToast: true,
      },
    }),

  getByUser: (userId: string): Promise<ApiResponse<Vehicle[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: VEHICLE_URLS.GET_BY_USER(userId),
      },
    }),
}

// ==================== SERVICE APIs ====================

export const serviceAPI = {
  list: (): Promise<ApiResponse<Service[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SERVICE_URLS.LIST,
      },
    }),

  create: (data: { name: string; description?: string }): Promise<ApiResponse<Service>> =>
    api({
      endpoint: {
        method: 'POST',
        url: SERVICE_URLS.CREATE,
        showToast: true,
      },
      payloadData: data,
    }),

  getById: (id: string): Promise<ApiResponse<Service>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SERVICE_URLS.GET_BY_ID(id),
      },
    }),

  update: (id: string, data: Partial<Service>): Promise<ApiResponse<Service>> =>
    api({
      endpoint: {
        method: 'PUT',
        url: SERVICE_URLS.UPDATE(id),
        showToast: true,
      },
      payloadData: data,
    }),

  delete: (id: string): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'DELETE',
        url: SERVICE_URLS.DELETE(id),
        showToast: true,
      },
    }),
}

// ==================== SHOP APIs ====================

export const shopAPI = {
  list: (): Promise<ApiResponse<Shop[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_URLS.LIST,
      },
    }),

  create: (data: any): Promise<ApiResponse<Shop>> =>
    api({
      endpoint: {
        method: 'POST',
        url: SHOP_URLS.CREATE,
        showToast: true,
      },
      payloadData: data,
    }),

  getById: (id: string): Promise<ApiResponse<Shop>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_URLS.GET_BY_ID(id),
      },
    }),

  update: (id: string, data: Partial<Shop>): Promise<ApiResponse<Shop>> =>
    api({
      endpoint: {
        method: 'PUT',
        url: SHOP_URLS.UPDATE(id),
        showToast: true,
      },
      payloadData: data,
    }),

  delete: (id: string): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'DELETE',
        url: SHOP_URLS.DELETE(id),
        showToast: true,
      },
    }),

  uploadFiles: (shopId: string, files: FormData): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'POST',
        url: SHOP_URLS.UPLOAD_FILES(shopId),
        isMultipart: true,
        showToast: true,
      },
      payloadData: files,
    }),

  getFiles: (shopId: string): Promise<ApiResponse<any[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_URLS.GET_FILES(shopId),
      },
    }),
}

// ==================== SHOP SERVICE APIs ====================

export const shopServiceAPI = {
  addServices: (data: {
    shop_id: string
    services: Array<{
      service_id: string
      base_price_cents: number
      currency: string
      estimated_minutes: number
      notes?: string
    }>
  }): Promise<ApiResponse<ShopService[]>> =>
    api({
      endpoint: {
        method: 'POST',
        url: SHOP_SERVICE_URLS.ADD_SERVICES,
        showToast: true,
      },
      payloadData: data,
    }),

  getShopServices: (shopId: string): Promise<ApiResponse<ShopService[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_SERVICE_URLS.GET_BY_SHOP(shopId),
      },
    }),

  getById: (id: string): Promise<ApiResponse<ShopService>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_SERVICE_URLS.GET_BY_ID(id),
      },
    }),

  update: (id: string, data: Partial<ShopService>): Promise<ApiResponse<ShopService>> =>
    api({
      endpoint: {
        method: 'PUT',
        url: SHOP_SERVICE_URLS.UPDATE(id),
        showToast: true,
      },
      payloadData: data,
    }),

  delete: (id: string): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'DELETE',
        url: SHOP_SERVICE_URLS.DELETE(id),
        showToast: true,
      },
    }),
}

// ==================== SHOP USER APIs ====================

export const shopUserAPI = {
  create: (data: {
    shop_id: string
    role_id: string
    user: {
      email: string
      password: string
      first_name: string
      last_name: string
    }
  }): Promise<ApiResponse<ShopUser>> =>
    api({
      endpoint: {
        method: 'POST',
        url: SHOP_USER_URLS.CREATE,
        showToast: true,
      },
      payloadData: data,
    }),

  getByShop: (shopId: string): Promise<ApiResponse<ShopUser[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_USER_URLS.GET_BY_SHOP(shopId),
      },
    }),

  getById: (id: string): Promise<ApiResponse<ShopUser>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_USER_URLS.GET_BY_ID(id),
      },
    }),

  update: (id: string, data: Partial<ShopUser>): Promise<ApiResponse<ShopUser>> =>
    api({
      endpoint: {
        method: 'PUT',
        url: SHOP_USER_URLS.UPDATE(id),
        showToast: true,
      },
      payloadData: data,
    }),

  delete: (id: string): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'DELETE',
        url: SHOP_USER_URLS.DELETE(id),
        showToast: true,
      },
    }),
}

// ==================== USER SERVICE REQUEST APIs ====================

export const userServiceRequestAPI = {
  list: (): Promise<ApiResponse<UserServiceRequest[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: USER_SERVICE_REQUEST_URLS.LIST,
      },
    }),

  create: (data: any): Promise<ApiResponse<UserServiceRequest>> =>
    api({
      endpoint: {
        method: 'POST',
        url: USER_SERVICE_REQUEST_URLS.CREATE,
        showToast: true,
      },
      payloadData: data,
    }),

  createWithItems: (data: {
    vehicle_id: string
    preferred_date: string
    preferred_time_of_day: 'morning' | 'afternoon' | 'evening' | 'anytime'
    pickup_location?: string
    delivery_location?: string
    notes?: string
    items: Array<{
      service_id: string
      notes?: string
    }>
  }): Promise<ApiResponse<UserServiceRequest>> =>
    api({
      endpoint: {
        method: 'POST',
        url: USER_SERVICE_REQUEST_URLS.CREATE_WITH_ITEMS,
        showToast: true,
      },
      payloadData: data,
    }),

  getById: (id: string): Promise<ApiResponse<UserServiceRequest>> =>
    api({
      endpoint: {
        method: 'GET',
        url: USER_SERVICE_REQUEST_URLS.GET_BY_ID(id),
      },
    }),

  getByUser: (userId: string): Promise<ApiResponse<UserServiceRequest[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: USER_SERVICE_REQUEST_URLS.GET_BY_USER(userId),
      },
    }),

  update: (id: string, data: Partial<UserServiceRequest>): Promise<ApiResponse<UserServiceRequest>> =>
    api({
      endpoint: {
        method: 'PUT',
        url: USER_SERVICE_REQUEST_URLS.UPDATE(id),
        showToast: true,
      },
      payloadData: data,
    }),

  delete: (id: string): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'DELETE',
        url: USER_SERVICE_REQUEST_URLS.DELETE(id),
        showToast: true,
      },
    }),

  uploadFiles: (requestId: string, files: FormData): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'POST',
        url: USER_SERVICE_REQUEST_URLS.UPLOAD_FILES(requestId),
        isMultipart: true,
        showToast: true,
      },
      payloadData: files,
    }),

  getFiles: (requestId: string): Promise<ApiResponse<any[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: USER_SERVICE_REQUEST_URLS.GET_FILES(requestId),
      },
    }),
}

// ==================== REQUEST ITEM APIs ====================

export const requestItemAPI = {
  create: (data: {
    user_service_request_id: string
    service_id: string
    notes?: string
  }): Promise<ApiResponse<RequestItem>> =>
    api({
      endpoint: {
        method: 'POST',
        url: REQUEST_ITEM_URLS.CREATE,
        showToast: true,
      },
      payloadData: data,
    }),

  getByRequest: (requestId: string): Promise<ApiResponse<RequestItem[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: REQUEST_ITEM_URLS.GET_BY_REQUEST(requestId),
      },
    }),

  getById: (id: string): Promise<ApiResponse<RequestItem>> =>
    api({
      endpoint: {
        method: 'GET',
        url: REQUEST_ITEM_URLS.GET_BY_ID(id),
      },
    }),

  update: (id: string, data: Partial<RequestItem>): Promise<ApiResponse<RequestItem>> =>
    api({
      endpoint: {
        method: 'PUT',
        url: REQUEST_ITEM_URLS.UPDATE(id),
        showToast: true,
      },
      payloadData: data,
    }),

  delete: (id: string): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'DELETE',
        url: REQUEST_ITEM_URLS.DELETE(id),
        showToast: true,
      },
    }),
}

// ==================== SHOP QUOTATION APIs ====================

export const shopQuotationAPI = {
  list: (): Promise<ApiResponse<Quotation[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_QUOTATION_URLS.LIST,
      },
    }),

  create: (data: any): Promise<ApiResponse<Quotation>> =>
    api({
      endpoint: {
        method: 'POST',
        url: SHOP_QUOTATION_URLS.CREATE,
        showToast: true,
      },
      payloadData: data,
    }),

  accept: (quotationId: string): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'POST',
        url: SHOP_QUOTATION_URLS.ACCEPT(quotationId),
        showToast: true,
      },
    }),

  getForUser: (userId: string): Promise<ApiResponse<Quotation[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_QUOTATION_URLS.GET_FOR_USER(userId),
      },
    }),

  getById: (id: string): Promise<ApiResponse<Quotation>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_QUOTATION_URLS.GET_BY_ID(id),
      },
    }),

  update: (id: string, updateData: any): Promise<ApiResponse<Quotation>> =>
    api({
      endpoint: {
        method: 'PATCH',
        url: SHOP_QUOTATION_URLS.UPDATE(id),
        showToast: true,
      },
      payloadData: updateData,
    }),

  updateSuggestedItem: (itemId: string, status: 'accepted' | 'rejected'): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'PATCH',
        url: SHOP_QUOTATION_URLS.UPDATE_SUGGESTED_ITEM(itemId),
        showToast: true,
      },
      payloadData: { status },
    }),
}

// ==================== QUOTATION ITEM APIs ====================

export const quotationItemAPI = {
  create: (data: any): Promise<ApiResponse<QuotationItem>> =>
    api({
      endpoint: {
        method: 'POST',
        url: QUOTATION_ITEM_URLS.CREATE,
        showToast: true,
      },
      payloadData: data,
    }),

  getByQuotation: (quotationId: string): Promise<ApiResponse<QuotationItem[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: QUOTATION_ITEM_URLS.GET_BY_QUOTATION(quotationId),
      },
    }),

  getById: (id: string): Promise<ApiResponse<QuotationItem>> =>
    api({
      endpoint: {
        method: 'GET',
        url: QUOTATION_ITEM_URLS.GET_BY_ID(id),
      },
    }),

  update: (id: string, data: Partial<QuotationItem>): Promise<ApiResponse<QuotationItem>> =>
    api({
      endpoint: {
        method: 'PUT',
        url: QUOTATION_ITEM_URLS.UPDATE(id),
        showToast: true,
      },
      payloadData: data,
    }),

  delete: (id: string): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'DELETE',
        url: QUOTATION_ITEM_URLS.DELETE(id),
        showToast: true,
      },
    }),
}

// ==================== SHOP USER SERVICE REQUEST APIs ====================

export const shopUserServiceRequestAPI = {
  getByShop: (shopId: string): Promise<ApiResponse<UserServiceRequest[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_USER_SERVICE_REQUEST_URLS.GET_BY_SHOP(shopId),
      },
    }),

  getById: (id: string, withDetails = true): Promise<ApiResponse<UserServiceRequest>> =>
    api({
      endpoint: {
        method: 'GET',
        url: SHOP_USER_SERVICE_REQUEST_URLS.GET_BY_ID(id, withDetails),
      },
    }),
}

// ==================== NOTIFICATION APIs ====================

export const notificationAPI = {
  getNotifications: (recipientType: 'shop' | 'user'): Promise<ApiResponse<any[]>> =>
    api({
      endpoint: {
        method: 'GET',
        url: NOTIFICATION_URLS.GET_NOTIFICATIONS(recipientType),
      },
    }),

  markAsRead: (id: string): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'PUT',
        url: NOTIFICATION_URLS.MARK_AS_READ(id),
        showToast: false,
      },
    }),

  delete: (id: string): Promise<ApiResponse> =>
    api({
      endpoint: {
        method: 'DELETE',
        url: NOTIFICATION_URLS.DELETE(id),
        showToast: true,
      },
    }),
}
