// API Base URL
const API_BASE_URL = typeof window !== 'undefined' 
  ? (window as any).NEXT_PUBLIC_API_URL || 'http://localhost:8081/api/v1'
  : 'http://localhost:8081/api/v1'

// Type Definitions
export interface ApiResponse<T = any> {
  data?: T
  error?: string
  message?: string
}

// Get token from localStorage
const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('jwt_token')
  }
  return null
}

// Set token in localStorage
export const setToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('jwt_token', token)
  }
}

// Remove token from localStorage
export const removeToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('jwt_token')
  }
}

// Generic API call function
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getToken()
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (options.headers) {
    Object.assign(headers, options.headers)
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      return {
        error: data.message || `HTTP error! status: ${response.status}`,
        data: undefined
      }
    }

    return { data }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'An error occurred',
      data: undefined
    }
  }
}

// Auth APIs
export const authAPI = {
  login: (username: string, password: string) =>
    apiCall<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  register: (userData: {
    email: string
    password: string
    first_name: string
    last_name: string
    role?: 'user' | 'shop_owner'
  }) =>
    apiCall('/users/', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  activate: (token: string) =>
    apiCall(`/users/activation?token=${token}`, {
      method: 'GET',
    }),

  getUserById: (userId: string) =>
    apiCall(`/users/${userId}`, {
      method: 'GET',
    }),
}

// Vehicle APIs
export const vehicleAPI = {
  list: () => apiCall<any[]>('/vehicles/'),

  getById: (id: string) => apiCall(`/vehicles/${id}`),

  create: (vehicleData: {
    make: string
    model: string
    year: number
    trim?: string
    vin: string
    plate: string
    region: string
    odometer_km: number
    fuel_type: string
    transmission: string
  }) =>
    apiCall('/vehicles/', {
      method: 'POST',
      body: JSON.stringify(vehicleData),
    }),

  update: (id: string, vehicleData: any) =>
    apiCall(`/vehicles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(vehicleData),
    }),

  delete: (id: string) =>
    apiCall(`/vehicles/${id}`, {
      method: 'DELETE',
    }),
}

// Service APIs
export const serviceAPI = {
  list: () => apiCall<any[]>('/services/'),
}

// Shop APIs
export const shopAPI = {
  create: (shopData: any) =>
    apiCall('/shops', {
      method: 'POST',
      body: JSON.stringify(shopData),
    }),

  getById: (id: string) => apiCall(`/shops/${id}`),

  uploadFiles: (formData: FormData) =>
    fetch(`${API_BASE_URL}/shops/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
      body: formData,
    }).then(res => res.json()),
}

// Shop Service APIs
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
  }) =>
    apiCall('/shopservices', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getShopServices: (shopId: string) =>
    apiCall(`/shopservices/${shopId}`),
}

// Shop User APIs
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
  }) =>
    apiCall('/shop-users', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}

// User Service Request APIs
export const userServiceRequestAPI = {
  createWithItems: (requestData: {
    request: any
    items: any[]
  }) =>
    apiCall('/user-service-requests/with-items', {
      method: 'POST',
      body: JSON.stringify(requestData),
    }),

  getByUser: () => apiCall('/user-service-requests/by-user'),

  getById: (id: string, withDetails = true) =>
    apiCall(`/user-service-requests/${id}?details=${withDetails ? '1' : '0'}`),

  uploadFiles: (formData: FormData) =>
    fetch(`${API_BASE_URL}/user-service-requests/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
      body: formData,
    }).then(res => res.json()),

  deleteFile: (fileId: string) =>
    apiCall(`/user-service-requests/upload/${fileId}`, {
      method: 'DELETE',
    }),
}

// Shop Quotation APIs
export const shopQuotationAPI = {
  createWithItems: (quotationData: {
    quotation: any
    items: any[]
  }) =>
    apiCall('/shop-quotations/with-items', {
      method: 'POST',
      body: JSON.stringify(quotationData),
    }),

  accept: (quotationId: string) =>
    apiCall(`/shop-quotations/accept/${quotationId}`, {
      method: 'POST',
    }),

  getForUser: (userId: string) =>
    apiCall(`/shop-quotations/for-user/${userId}`),

  getById: (id: string) => apiCall(`/shop-quotations/${id}`),

  update: (id: string, updateData: any) =>
    apiCall(`/shop-quotations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updateData),
    }),

  updateSuggestedItem: (itemId: string, status: 'accepted' | 'rejected') =>
    apiCall(`/shop-quotations/suggested/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
}

// Shop User Service Request APIs
export const shopUserServiceRequestAPI = {
  getByShop: (shopId: string) =>
    apiCall(`/shop-user-service-requests/by-shop/${shopId}`),

  getById: (id: string, withDetails = true) =>
    apiCall(`/shop-user-service-requests/${id}?details=${withDetails ? '1' : '0'}`),
}

// Notification APIs
export const notificationAPI = {
  getNotifications: (recipientType: 'shop' | 'user') =>
    apiCall(`/notifications?recipient_type=${recipientType}`),
}
