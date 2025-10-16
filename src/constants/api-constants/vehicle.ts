import { ApiEndpoint } from "@/api-service/api";
import { API_URLS } from "../apiUrls";

// Vehicles
export const CREATE_VEHICLE_API: ApiEndpoint = {
  url: API_URLS.CREATE_VEHICLE_URL,
  method: "POST",
  withToken: true,
  isMultipart: false,
  showToast: true,
};

export const GET_VEHICLE_BY_ID_API = (id: string): ApiEndpoint => ({
  url: API_URLS.GET_VEHICLE_BY_ID_URL(id),
  method: "GET",
  withToken: true,
  isMultipart: false,
  showToast: false,
});

export const LIST_VEHICLES_API: ApiEndpoint = {
  url: API_URLS.LIST_VEHICLES_URL,
  method: "GET",
  withToken: true,
  isMultipart: false,
  showToast: false,
};

export const UPDATE_VEHICLE_API = (id: string): ApiEndpoint => ({
  url: API_URLS.UPDATE_VEHICLE_URL(id),
  method: "PUT",
  withToken: true,
  isMultipart: false,
  showToast: true,
});

export const DELETE_VEHICLE_API = (id: string): ApiEndpoint => ({
  url: API_URLS.DELETE_VEHICLE_URL(id),
  method: "DELETE",
  withToken: true,
  isMultipart: false,
  showToast: true,
});