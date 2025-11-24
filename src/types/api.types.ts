// User Types
export interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  role?: 'user' | 'shop_owner' | 'shop_employee'
  created_at?: string
  updated_at?: string
}

export interface LoginResponse {
  access_token: string
  refresh_token: string
  user: User
  // Legacy support
  token?: string
}

// Shop User Types
export interface ShopUser {
  id: string
  shop_id: string
  user_id: string
  role_id: string
  user?: User
  created_at?: string
  updated_at?: string
}

// Vehicle Types
export interface Vehicle {
  id: string
  user_id: string
  make: string
  model: string
  year: number
  trim?: string
  vin: string
  plate: string
  region: string
  odometer_km: number
  fuel_type: 'gas' | 'diesel' | 'hybrid' | 'electric'
  transmission: 'auto' | 'manual'
  created_at?: string
  updated_at?: string
}

export interface CreateVehicleData {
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
}

// Service Types
export interface Service {
  id: string
  name: string
  description?: string
  category?: string
  created_at?: string
}

export interface ShopService {
  id: string
  shop_id: string
  service_id: string
  base_price_cents: number
  currency: string
  estimated_minutes: number
  notes?: string
  service?: Service
}

// Shop Types
export interface Shop {
  id: string
  name: string
  address_line_1: string
  address_line_2?: string
  city: string
  region: string
  postal_code: string
  country_code: string
  latitude?: number
  longitude?: number
  metadata?: Record<string, any>
  services?: ShopService[]
  images?: string[]
  created_at?: string
  updated_at?: string
}

export interface ShopServiceDto {
  service_id: string
  base_price_cents: number
  currency: string
  estimated_minutes: number
  notes?: string
}

export interface CreateShopData {
  name: string
  address_line_1: string
  address_line_2?: string
  city: string
  region: string
  postal_code: string
  country_code: string
  latitude?: number
  longitude?: number
  business_type?: string
  place_id?: string
  metadata?: {
    phone_number?: string
    email?: string
    description?: string
    [key: string]: any
  }
  services?: ShopServiceDto[]
}

// User Service Request Types
export interface UserServiceRequest {
  id: string
  user_id: string
  vehicle_id: string
  status: 'open' | 'closed' | 'in_progress'
  latitude?: number
  longitude?: number
  address?: string
  city?: string
  region?: string
  postal_code?: string
  country_code?: string
  preferred_start?: string
  preferred_end?: string
  notes?: string
  budget_cents?: number
  currency?: string
  created_at?: string
  updated_at?: string
  vehicle?: Vehicle
  items?: RequestItem[]
  files?: RequestFile[]
}

export interface RequestItem {
  id: string
  request_id: string
  service_id: string
  detail?: string
  quantity: number
  service?: Service
  created_at?: string
}

export interface RequestFile {
  id: string
  request_id: string
  file_url: string
  file_type: string
  category: string
  created_at?: string
}

export interface CreateUserServiceRequestData {
  request: {
    vehicle_id: string
    status: string
    latitude?: number
    longitude?: number
    address?: string
    city?: string
    region?: string
    postal_code?: string
    country_code?: string
    preferred_start?: string
    preferred_end?: string
    notes?: string
    budget_cents?: number
    currency?: string
  }
  items: {
    service_id: string
    detail?: string
    quantity: number
  }[]
}

// Quotation Types
export interface Quotation {
  id: string
  request_id: string
  shop_id: string
  shop_user_service_request_id?: string
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'
  subtotal_cents: number
  tax_cents: number
  total_cents: number
  currency: string
  valid_until?: string
  estimated_minutes?: number
  message_to_customer?: string
  tags?: string
  created_by?: string
  revised: boolean
  created_at?: string
  updated_at?: string
  shop?: Shop
  items?: QuotationItem[]
}

export interface QuotationItem {
  id: string
  quotation_id: string
  request_item_id?: string
  service_id: string
  description?: string
  quantity: number
  unit_price_cents: number
  revised: boolean
  is_suggested?: boolean
  suggested_status?: 'pending' | 'accepted' | 'rejected'
  service?: Service
  created_at?: string
}

export interface CreateQuotationData {
  quotation: {
    request_id: string
    shop_id: string
    shop_user_service_request_id?: string
    status: string
    subtotal_cents: number
    tax_cents: number
    total_cents: number
    currency: string
    valid_until?: string
    estimated_minutes?: number
    message_to_customer?: string
    tags?: string
    created_by?: string
    revised: boolean
  }
  items: {
    request_item_id?: string
    service_id: string
    description?: string
    quantity: number
    unit_price_cents: number
    revised: boolean
    is_suggested?: boolean
  }[]
}

// Notification Types
export interface Notification {
  id: string
  recipient_type: 'shop' | 'user'
  recipient_id: string
  title: string
  message: string
  read: boolean
  created_at: string
  metadata?: Record<string, any>
}
