import { ApiEndpoint } from "@/api-service/api";
import { API_URLS } from "../apiUrls";
// Shops
export const CREATE_SHOP_API: ApiEndpoint = {
  url: API_URLS.CREATE_SHOP_URL,
  method: "POST",
  withToken: true,
  isMultipart: false,
  showToast: true,
};

export const UPLOAD_SHOP_FILE_API: ApiEndpoint = {
  url: API_URLS.UPLOAD_SHOP_FILE_URL,
  method: "POST",
  withToken: true,
  isMultipart: true,
  showToast: true,
};

export const UPDATE_SHOP_API = (id: string): ApiEndpoint => ({
  url: API_URLS.UPDATE_SHOP_URL(id),
  method: "PUT",
  withToken: true,
  isMultipart: false,
  showToast: true,
});

export const DELETE_SHOP_API = (id: string): ApiEndpoint => ({
  url: API_URLS.DELETE_SHOP_URL(id),
  method: "DELETE",
  withToken: true,
  isMultipart: false,
  showToast: true,
});

export const GET_SHOP_BY_ID_API = (id: string): ApiEndpoint => ({
  url: API_URLS.GET_SHOP_BY_ID_URL(id),
  method: "GET",
  withToken: true,
  isMultipart: false,
  showToast: false,
});

export const LIST_SHOPS_API: ApiEndpoint = {
  url: API_URLS.LIST_SHOPS_URL,
  method: "GET",
  withToken: true,
  isMultipart: false,
  showToast: false,
};