export const API_URLS = {
  // ============AUTH ENDPOINTS: ============
  LOGIN_URL: "/auth/login",
  GET_REFRESH_TOKEN_URL: "/auth/refresh",

  // ============USER ENDPOINTS: ============
  CREATE_USER_URL: "/users/",
  GET_USER_BY_ID_URL: "/users/:id",
  ACTIVATE_USER_URL: "/users/activation",

  // ============VEHICLE ENDPOINTS: ============
  CREATE_VEHICLE_URL: "/vehicles/",
  GET_VEHICLE_BY_ID_URL: "/vehicles/:id",
  GET_USER_VEHICLES_URL: "/vehicles/",
  UPDATE_VEHICLE_URL: "/vehicles/:id",
  DELETE_VEHICLE_URL: "/vehicles/:id",

  // ============SERVICE ENDPOINTS: ============
  GET_SERVICES_URL: "/services/",

  // ============SHOP ENDPOINTS: ============
  GET_SHOP_BY_ID_URL: "/shops/:id",
  CREATE_SHOP_URL: "/shops/",
  GET_USER_SHOPS_URL: "/shops/",
  UPLOAD_SHOP_FILES_URL: "/shops/upload",
  UPDATE_SHOP_URL: "/shops/:id",
  DELETE_SHOP_URL: "/shops/:id",

  // ============SHOP SERVICE ENDPOINTS: ============
  ADD_SERVICE_TO_SHOP_URL: "/shopservices/",
  REMOVE_SERVICE_FROM_SHOP_URL: "/shopservices/:shop_id/:service_id",
  GET_SERVICES_BY_SHOP_URL: "/shopservices/:shop_id",

  // ============SHOP USER ENDPOINTS: ============
  CREATE_AND_ADD_USER_TO_SHOP_URL: "/shop-users/",
  REMOVE_USER_FROM_SHOP_URL: "/shop-users/:shop_id/:user_id",
  GET_USERS_BY_SHOP_URL: "/shop-users/:shop_id/users",

  // ============SHOP QUOTATION ENDPOINTS: ============
  CREATE_QUOTATION_URL: "/shop-quotations/",
  CREATE_QUOTATION_WITH_ITEMS_URL: "/shop-quotations/with-items",
  SET_SUGGESTED_STATUS_ON_ITEM_URL: "/shop-quotations/suggested/:itemID",
  LIST_QUOTATIONS_BY_REQUEST_URL: "/shop-quotations/by-request/:requestID",
  LIST_QUOTATIONS_BY_SHOP_URL: "/shop-quotations/by-shop/:shopID",
  LIST_QUOTATIONS_BY_STATUS_URL: "/shop-quotations/status",
  REPLACE_QUOTATION_ITEMS_URL: "/shop-quotations/:id/items",
  RECOMPUTE_QUOTATION_TOTALS_URL: "/shop-quotations/:id/totals/recompute",
  GET_QUOTATION_BY_ID_URL: "/shop-quotations/:id",
  GET_QUOTATION_FOR_USER_URL: "/shop-quotations/for-user/:id",
  UPDATE_QUOTATION_URL: "/shop-quotations/:id",
  PARTIAL_UPDATE_QUOTATION_URL: "/shop-quotations/:id",
  SET_QUOTATION_STATUS_URL: "/shop-quotations/:id/status",
  SET_QUOTATION_REVISED_URL: "/shop-quotations/:id/revised",
  DELETE_QUOTATION_URL: "/shop-quotations/:id",
  ACCEPT_QUOTATION_URL: "/shop-quotations/accept/:id",
};
