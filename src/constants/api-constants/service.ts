import { ApiEndpoint } from "@/api-service/api";
import { API_URLS } from "../apiUrls";
// Services
export const LIST_SERVICES_API: ApiEndpoint = {
  url: API_URLS.LIST_SERVICES_URL,
  method: "GET",
  withToken: true,
  isMultipart: false,
  showToast: false,
};