const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

const TOKEN_KEY = "adh_token";
const USER_KEY = "adh_current_user";

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id || user._id || "",
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    businessName: user.businessName || "",
    role: user.role || "buyer",
  };
}

export function getStoredAuthUser() {
  try {
    const token = getAuthToken();
    if (!token) return null;
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return sanitizeUser(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function setAuthSession(token, user) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(sanitizeUser(user)));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, headers = {}, auth = true } = options;
  const reqHeaders = { ...headers };

  if (body !== undefined && !(body instanceof FormData)) {
    reqHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getAuthToken();
    if (token) {
      reqHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: reqHeaders,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    const err = new Error(
      `Unable to reach the server at ${API_BASE_URL}. Please make sure the backend is running.`
    );
    err.isNetworkError = true;
    throw err;
  }

  let data = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  } else {
    const text = await res.text().catch(() => "");
    data = text ? { message: text } : null;
  }

  if (!res.ok) {
    const detailText =
      Array.isArray(data?.details) && data.details.length > 0
        ? `: ${data.details.join(" ")}`
        : "";
    const message =
      (data?.error || data?.message || `Request failed with status ${res.status}`) +
      detailText;
    const err = new Error(message);
    err.status = res.status;
    err.details = data?.details;
    throw err;
  }

  return data;
}

export function normalizeProduct(p) {
  if (!p) return null;
  const id = p._id || p.id;
  const category = p.category || p.cat || "Najmin";
  const rawVariants =
    Array.isArray(p.variants) && p.variants.length > 0
      ? p.variants
      : [
          {
            id: `${p.code || id || "ADH"}-v1`,
            color: p.color || "Standard",
            price: Number(p.price) || 0,
            stock: p.stock !== undefined ? Number(p.stock) : p.inStock === false ? 0 : 25,
            image: p.image || "/images/1.jpeg",
          },
        ];

  const variants = rawVariants.map((v, i) => ({
    id: v.id || `${p.code || id || "ADH"}-v${i + 1}`,
    color: v.color || "Standard",
    price: v.price !== undefined ? Number(v.price) : Number(p.price) || 0,
    stock: v.stock !== undefined ? Number(v.stock) : 0,
    image: v.image || p.image || "/images/1.jpeg",
  }));

  const primary = variants[0];
  const computedStock =
    p.stock !== undefined
      ? Number(p.stock)
      : variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);

  return {
    ...p,
    id,
    _id: p._id || id,
    cat: category,
    category,
    code: p.code || `ADH-${String(id).slice(-4).toUpperCase()}`,
    name: p.name || "",
    fabric: p.fabric || category,
    color: p.color || primary.color,
    cut: p.cut || "2.25m",
    price: p.price !== undefined ? Number(p.price) : primary.price,
    mrp:
      p.mrp !== undefined
        ? Number(p.mrp)
        : p.price !== undefined
          ? Number(p.price)
          : primary.price,
    image: p.image || primary.image || "/images/1.jpeg",
    description: p.description || "",
    stock: computedStock,
    inStock: p.inStock !== undefined ? Boolean(p.inStock) : computedStock > 0,
    status: p.status || "Active",
    productType: p.productType || "Dupatta",
    tags: Array.isArray(p.tags) ? p.tags.join(", ") : p.tags || "",
    variants,
  };
}

export function formatOrderDate(rawDate) {
  if (!rawDate) return "";
  const dt = new Date(rawDate);
  if (Number.isNaN(dt.getTime())) return String(rawDate);
  return dt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function normalizeOrder(o) {
  if (!o) return null;
  const items = Array.isArray(o.items)
    ? o.items.map((it) => {
        const prodObj = it.product && typeof it.product === "object" ? it.product : null;
        return {
          id: prodObj?._id || it.product || it.id,
          product: prodObj?._id || it.product || undefined,
          code: it.code || prodObj?.code || "",
          name: it.name || prodObj?.name || "Dupatta",
          qty: Number(it.qty) || 1,
          price: Number(it.price ?? prodObj?.price ?? 0),
          color: it.color || "",
          fabric: it.fabric || "",
          cut: it.cut || "2.25m",
          image: it.image || prodObj?.image || "/images/1.jpeg",
        };
      })
    : [];

  const totalItems =
    o.totalItems !== undefined
      ? Number(o.totalItems)
      : items.reduce((sum, it) => sum + it.qty, 0);
  const totalAmount =
    o.total !== undefined
      ? Number(o.total)
      : o.totalAmount !== undefined
        ? Number(o.totalAmount)
        : items.reduce((sum, it) => sum + it.price * it.qty, 0);

  const userObj = o.user && typeof o.user === "object" ? o.user : null;

  return {
    ...o,
    _id: o._id || o.id,
    id: o.orderNumber || o._id || o.id,
    orderNumber: o.orderNumber || o._id || o.id,
    userId: userObj?._id || (typeof o.user === "string" ? o.user : o.userId || null),
    date: formatOrderDate(o.createdAt || o.date),
    createdAt: o.createdAt || o.date,
    customerName: o.customerName || userObj?.name || "Buyer",
    customerPhone: o.customerPhone || userObj?.phone || "",
    customerEmail: o.customerEmail || userObj?.email || "",
    businessName: o.businessName || userObj?.businessName || "",
    items,
    totalItems,
    total: totalAmount,
    totalAmount,
    payment: o.payment || "COD / Pending Verification",
    status: o.status || "Placed",
    statusHistory: Array.isArray(o.statusHistory) ? o.statusHistory : [],
    courier: o.courier || "",
    trackingId: o.trackingId || "",
    expected: o.expected || "",
    notes: o.notes || "",
    shippingAddress: o.shippingAddress || "",
  };
}

export const api = {
  // Auth
  register: (payload) =>
    apiRequest("/api/auth/register", { method: "POST", body: payload, auth: false }),
  login: (payload) =>
    apiRequest("/api/auth/login", { method: "POST", body: payload, auth: false }),
  me: () => apiRequest("/api/auth/me"),
  changePassword: (payload) =>
    apiRequest("/api/auth/password", { method: "PATCH", body: payload }),

  // Products
  getProducts: async (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    const data = await apiRequest(`/api/products${suffix}`, { auth: false });
    return (data.products || []).map(normalizeProduct);
  },
  getProductById: async (id) => {
    const data = await apiRequest(`/api/products/${encodeURIComponent(id)}`, { auth: false });
    return normalizeProduct(data.product);
  },
  createProduct: async (payload) => {
    const data = await apiRequest("/api/products", { method: "POST", body: payload });
    return normalizeProduct(data.product);
  },
  updateProduct: async (id, payload) => {
    const data = await apiRequest(`/api/products/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: payload,
    });
    return normalizeProduct(data.product);
  },
  deleteProduct: (id) =>
    apiRequest(`/api/products/${encodeURIComponent(id)}`, { method: "DELETE" }),

  // Orders
  createOrder: async (payload) => {
    const data = await apiRequest("/api/orders", { method: "POST", body: payload });
    return normalizeOrder(data.order);
  },
  getMyOrders: async () => {
    const data = await apiRequest("/api/orders/my");
    return (data.orders || []).map(normalizeOrder);
  },
  getAllOrders: async (status) => {
    const suffix = status && status !== "All" ? `?status=${encodeURIComponent(status)}` : "";
    const data = await apiRequest(`/api/orders${suffix}`);
    return (data.orders || []).map(normalizeOrder);
  },
  updateOrderStatus: async (id, payload) => {
    const data = await apiRequest(`/api/orders/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: payload,
    });
    return normalizeOrder(data.order);
  },
  deleteOrder: (id) =>
    apiRequest(`/api/orders/${encodeURIComponent(id)}`, { method: "DELETE" }),

  // Users / Customers (Admin)
  getUsers: async (search = "") => {
    const suffix = search && search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
    const data = await apiRequest(`/api/users${suffix}`);
    return (data.users || []).map(sanitizeUser);
  },
  createUser: async (payload) => {
    const data = await apiRequest("/api/users", { method: "POST", body: payload });
    return sanitizeUser(data.user);
  },
  deleteUser: (id) =>
    apiRequest(`/api/users/${encodeURIComponent(id)}`, { method: "DELETE" }),

  // Store Settings
  getSettings: async () => {
    const data = await apiRequest("/api/settings", { auth: false });
    return data.settings || null;
  },
  updateSettings: async (payload) => {
    const data = await apiRequest("/api/settings", { method: "PUT", body: payload });
    return data.settings || null;
  },
};

export default api;
