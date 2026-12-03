const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("auth_token");
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = {
    ...(!isFormData && { "Content-Type": "application/json" }),
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || data.message || "Request failed");
  }

  return data;
}

export const staffApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/staff?${query}`);
  },
  get: (id) => apiFetch(`/staff/${id}`),
  create: (data) => {
    return apiFetch("/staff", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
  update: (id, data) => apiFetch(`/staff/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => apiFetch(`/staff/${id}`, { method: "DELETE" }),
};

export const rolesApi = {
  list: () => apiFetch("/roles"),
  get: (id) => apiFetch(`/roles/${id}`),
  create: (data) => apiFetch("/roles", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => apiFetch(`/roles/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => apiFetch(`/roles/${id}`, { method: "DELETE" }),
};

export const usersApi = {
  list: () => apiFetch("/staff"), // reuse staff endpoint
  updateRole: (userId, role) => apiFetch(`/staff/${userId}`, { method: "PUT", body: JSON.stringify({ role }) }),
};

export const settingsApi = {
  get: (storeId) =>
    apiFetch(`/settings${storeId ? `?storeId=${encodeURIComponent(storeId)}` : ""}`),
  update: (data) => apiFetch("/settings", { method: "PUT", body: JSON.stringify(data) }),
  getStorage: () => apiFetch("/settings/storage"),
  updateStorage: (data) =>
    apiFetch("/settings/storage", { method: "PUT", body: JSON.stringify(data) }),
  getSystem: () => apiFetch("/settings/system"),
  updateSystem: (section, values) =>
    apiFetch("/settings/system", {
      method: "PUT",
      body: JSON.stringify({ section, values }),
    }),
  uploadBusinessAsset: (field, file) =>
    apiFetch(`/settings/assets/${encodeURIComponent(field)}`, {
      method: "POST",
      body: file,
      headers: { "Content-Type": file.type },
    }),
  getGlobal: () => apiFetch("/settings/global"),
  updateGlobal: (data) => apiFetch("/settings/global", { method: "PUT", body: JSON.stringify(data) }),
  uploadGlobalAsset: (field, file) =>
    apiFetch(`/settings/global/assets/${encodeURIComponent(field)}`, {
      method: "POST",
      body: file,
      headers: { "Content-Type": file.type },
    }),
  deleteGlobalAsset: (field) =>
    apiFetch(`/settings/global/assets/${encodeURIComponent(field)}`, { method: "DELETE" }),
  locale: () => apiFetch("/settings/locale"),
  updateLocale: (data) => apiFetch("/settings/locale", { method: "PUT", body: JSON.stringify(data) }),
  topbarTranslations: (locale) =>
    apiFetch("/settings/translations/topbar", {
      method: "POST",
      body: JSON.stringify({ locale }),
    }),
  currencies: () => apiFetch("/settings/currencies"),
  createCurrency: (data) => apiFetch("/settings/currencies", { method: "POST", body: JSON.stringify(data) }),
  updateCurrency: (code, data) =>
    apiFetch(`/settings/currencies/${encodeURIComponent(code)}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCurrency: (code) =>
    apiFetch(`/settings/currencies/${encodeURIComponent(code)}`, { method: "DELETE" }),
  languages: () => apiFetch("/settings/languages"),
  updateLanguage: (locale, data) =>
    apiFetch(`/settings/languages/${encodeURIComponent(locale)}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteLanguage: (locale) =>
    apiFetch(`/settings/languages/${encodeURIComponent(locale)}`, { method: "DELETE" }),
  gateways: () => apiFetch("/settings/gateways"),
  availableGateways: () => apiFetch("/settings/gateways/available"),
  updateGateway: (id, data) =>
    apiFetch(`/settings/gateways/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

export function getPublicAssetUrl(url) {
  if (!url || /^(https?:|data:|blob:)/i.test(url)) return url;
  const backendOrigin = API_BASE.replace(/\/api\/?$/, "");
  return `${backendOrigin}${url.startsWith("/") ? url : `/${url}`}`;
}

export const storesApi = {
  list: () => apiFetch("/stores"),
  create: (data) => apiFetch("/stores", { method: "POST", body: JSON.stringify(data) }),
  get: (id) => apiFetch(`/stores/${id}`),
  update: (id, data) => apiFetch(`/stores/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => apiFetch(`/stores/${id}`, { method: "DELETE" }),
};

export const categoriesApi = {
  list: (storeId) =>
    apiFetch(`/categories${storeId ? `?storeId=${encodeURIComponent(storeId)}` : ""}`),
  create: (data) => apiFetch("/categories", { method: "POST", body: JSON.stringify(data) }),
  get: (id) => apiFetch(`/categories/${id}`),
  update: (id, data) => apiFetch(`/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => apiFetch(`/categories/${id}`, { method: "DELETE" }),
};

export const productMetadataApi = {
  options: () => apiFetch("/product-metadata"),
  list: (type) => apiFetch(`/product-metadata/${encodeURIComponent(type)}`),
  create: (type, data) =>
    apiFetch(`/product-metadata/${encodeURIComponent(type)}`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (type, id, data) =>
    apiFetch(
      `/product-metadata/${encodeURIComponent(type)}/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(data) }
    ),
  delete: (type, id) =>
    apiFetch(
      `/product-metadata/${encodeURIComponent(type)}/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    ),
};

export const productsApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/products?${query}`);
  },
  create: (data) => apiFetch("/products", { method: "POST", body: JSON.stringify(data) }),
  get: (id) => apiFetch(`/products/${id}`),
  update: (id, data) => apiFetch(`/products/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  updateStock: (id, stock) =>
    apiFetch(`/products/${id}/stock`, { method: "PATCH", body: JSON.stringify({ stock }) }),
  delete: (id) => apiFetch(`/products/${id}`, { method: "DELETE" }),
  bulkImport: (products) => apiFetch("/products/bulk-import", { method: "POST", body: JSON.stringify({ products }) }),
};

export const customersApi = {
  list: (params = {}) => apiFetch(`/customers?${new URLSearchParams(params).toString()}`),
  create: (data) => apiFetch("/customers", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => apiFetch(`/customers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => apiFetch(`/customers/${id}`, { method: "DELETE" }),
};

export const salesApi = {
  list: (params = {}) => apiFetch(`/sales?${new URLSearchParams(params).toString()}`),
  get: (id) => apiFetch(`/sales/${id}`),
  dues: (cashOnly = false) => apiFetch(`/sales/dues?cashOnly=${cashOnly}`),
  create: (data) => apiFetch("/sales", { method: "POST", body: JSON.stringify(data) }),
  recordPayment: (id, data) => apiFetch(`/sales/${id}/payments`, { method: "PATCH", body: JSON.stringify(data) }),
  updateDue: (id, dueAmount) => apiFetch(`/sales/${id}/due`, { method: "PATCH", body: JSON.stringify({ dueAmount }) }),
  delete: (id) => apiFetch(`/sales/${id}`, { method: "DELETE" }),
};

export const subscriptionsApi = {
  entitlements: () => apiFetch("/subscriptions/entitlements"),
  status: () => apiFetch("/subscriptions/status"),
  plans: () => apiFetch("/subscriptions/plans"),
  managePlans: () => apiFetch("/subscriptions/plans/manage"),
  createPlan: (data) => apiFetch("/subscriptions/plans", { method: "POST", body: JSON.stringify(data) }),
  updatePlan: (id, data) => apiFetch(`/subscriptions/plans/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(data),
  }),
  deletePlan: (id) => apiFetch(`/subscriptions/plans/${encodeURIComponent(id)}`, { method: "DELETE" }),
  checkout: (data) => apiFetch("/subscriptions/checkout", {
    method: "POST",
    body: JSON.stringify(data),
  }),
  storeSubscriptions: (storeId) => apiFetch(`/subscriptions/store/${storeId}`),
  create: (data) => apiFetch("/subscriptions", { method: "POST", body: JSON.stringify(data) }),
};

export const backupsApi = {
  list: () => apiFetch("/backups"),
  create: () => apiFetch("/backups", { method: "POST", body: JSON.stringify({}) }),
  download: async (id, filename) => {
    const token = localStorage.getItem("auth_token");
    const res = await fetch(`${API_BASE}/backups/${encodeURIComponent(id)}/download`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Could not download backup.");
    }

    const url = URL.createObjectURL(await res.blob());
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || "backup.json.gz";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};

export const reportsApi = {
  sales: (params) => apiFetch(`/reports/sales?${new URLSearchParams(params).toString()}`),
  inventory: (storeId) => apiFetch(`/reports/inventory?storeId=${storeId}`),
  dailySummary: (params) => apiFetch(`/reports/daily-summary?${new URLSearchParams(params).toString()}`),
  dashboard: (params) => apiFetch(`/reports/dashboard?${new URLSearchParams(params).toString()}`),
};

export const advertisingApi = {
  list: (params = {}) =>
    apiFetch(`/advertising?${new URLSearchParams(params).toString()}`),
  active: () => apiFetch("/advertising/public/active"),
  create: (formData) =>
    apiFetch("/advertising", { method: "POST", body: formData }),
  updateStatus: (id, status) =>
    apiFetch(`/advertising/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  delete: (id) =>
    apiFetch(`/advertising/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

export const superAdminApi = {
  dashboard: (params = {}) =>
    apiFetch(`/super-admin/dashboard?${new URLSearchParams(params).toString()}`),
  subscriptionReport: () => apiFetch("/super-admin/subscription-report"),
  manualPaymentReport: () => apiFetch("/super-admin/manual-payment-report"),
  activeStoreReport: () => apiFetch("/super-admin/active-store-report"),
  expiredStoreReport: () => apiFetch("/super-admin/expired-store-report"),
  categories: {
    list: () => apiFetch("/super-admin/categories"),
    create: (data) =>
      apiFetch("/super-admin/categories", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateCategory: (id, data) =>
      apiFetch(`/super-admin/categories/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteCategory: (id) =>
      apiFetch(`/super-admin/categories/${id}`, { method: "DELETE" }),
  },
};

export default apiFetch;