import { ApiEndpoint } from '@/api-service/api';
import { API_URLS } from '../apiUrls';

// Authentication
export const LOGIN_API: ApiEndpoint = {
  url: API_URLS.LOGIN_URL,
  method: 'POST',
  withToken: false,
  isMultipart: false,
  showToast: true
};

export const SIGNUP_API: ApiEndpoint = {
  url: API_URLS.CREATE_USER_URL,
  method: 'POST',
  withToken: false,
  isMultipart: false,
  showToast: true
};

export const REFRESH_TOKEN_API: ApiEndpoint = {
  url: API_URLS.REFRESH_TOKEN_URL,
  method: 'POST',
  withToken: false,
  isMultipart: false,
  showToast: false
};

// MFA - TOTP
export const ENROLL_TOTP_API: ApiEndpoint = {
  url: API_URLS.ENROLL_TOTP_URL,
  method: 'POST',
  withToken: true,
  isMultipart: false,
  showToast: true
};

export const VERIFY_TOTP_API: ApiEndpoint = {
  url: API_URLS.VERIFY_TOTP_URL,
  method: 'POST',
  withToken: true,
  isMultipart: false,
  showToast: true
};
