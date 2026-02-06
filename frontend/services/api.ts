// ═══════════════════════════════════════════════════════════════════════════
// API SERVICE - Central API client for backend communication
// ═══════════════════════════════════════════════════════════════════════════

// Base URL for backend API (change for production)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// ─────────────────────────────────────────────────────────────────────────────
// API Response Types
// ─────────────────────────────────────────────────────────────────────────────
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
    };
}

// ─────────────────────────────────────────────────────────────────────────────
// Token Management
// ─────────────────────────────────────────────────────────────────────────────
let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
    authToken = token;
    if (token) {
        localStorage.setItem('oakya_auth_token', token);
    } else {
        localStorage.removeItem('oakya_auth_token');
    }
}

export function getAuthToken(): string | null {
    if (!authToken) {
        authToken = localStorage.getItem('oakya_auth_token');
    }
    return authToken;
}

export function clearAuth(): void {
    authToken = null;
    localStorage.removeItem('oakya_auth_token');
    localStorage.removeItem('oakya_user');
    localStorage.removeItem('oakya_admin');
}

// ─────────────────────────────────────────────────────────────────────────────
// Core HTTP Client
// ─────────────────────────────────────────────────────────────────────────────
async function request<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = getAuthToken();

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    try {
        const response = await fetch(url, {
            ...options,
            headers,
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: {
                    code: data.code || 'ERROR',
                    message: data.message || 'An error occurred',
                },
            };
        }

        return data;
    } catch (error: any) {
        console.error('API request failed:', error);
        return {
            success: false,
            error: {
                code: 'NETWORK_ERROR',
                message: error.message || 'Network request failed',
            },
        };
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// HTTP Methods
// ─────────────────────────────────────────────────────────────────────────────
export const api = {
    get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),

    post: <T>(endpoint: string, body?: any) =>
        request<T>(endpoint, {
            method: 'POST',
            body: body ? JSON.stringify(body) : undefined,
        }),

    put: <T>(endpoint: string, body?: any) =>
        request<T>(endpoint, {
            method: 'PUT',
            body: body ? JSON.stringify(body) : undefined,
        }),

    delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
};

// ═══════════════════════════════════════════════════════════════════════════
// API ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────────────────────────────────────
// Health
// ─────────────────────────────────────────────────────────────────────────────
export const healthApi = {
    check: () => api.get('/health'),
    ping: () => api.get('/health/ping'),
};

// ─────────────────────────────────────────────────────────────────────────────
// Auth
// ─────────────────────────────────────────────────────────────────────────────
export const authApi = {
    registerUser: (data: { email: string; name?: string; phone?: string }) =>
        api.post('/api/v1/auth/register-user', data),

    getCurrentUser: () => api.get('/api/v1/auth/me'),

    setAdmin: () => api.post('/api/v1/auth/set-admin'),

    transferAdmin: (newAdminEmail: string) =>
        api.post('/api/v1/auth/transfer-admin', { newAdminEmail }),
};

// ─────────────────────────────────────────────────────────────────────────────
// Products
// ─────────────────────────────────────────────────────────────────────────────
export interface CreateProductData {
    name: string;
    description: string;
    categoryId: string;
    originalPrice: number;
    discountedPrice?: number;
    images?: string[];
    featured?: boolean;
    variants?: { size: string; color: string; stock: number; sku?: string }[];
}

export const productsApi = {
    list: (params?: { category?: string; featured?: boolean; limit?: number }) => {
        const query = new URLSearchParams();
        if (params?.category) query.set('category', params.category);
        if (params?.featured) query.set('featured', 'true');
        if (params?.limit) query.set('limit', params.limit.toString());
        const queryStr = query.toString();
        return api.get(`/api/v1/products${queryStr ? `?${queryStr}` : ''}`);
    },

    getById: (productId: string) => api.get(`/api/v1/products/${productId}`),

    getBySlug: (slug: string) => api.get(`/api/v1/products/slug/${slug}`),

    create: (data: CreateProductData) => api.post('/api/v1/products', data),

    update: (productId: string, data: Partial<CreateProductData>) =>
        api.put(`/api/v1/products/${productId}`, data),

    updateStock: (productId: string, variantId: string, stock: number) =>
        api.put(`/api/v1/products/${productId}/variants/${variantId}/stock`, { stock }),
};

// ─────────────────────────────────────────────────────────────────────────────
// Categories (Public + Admin)
// ─────────────────────────────────────────────────────────────────────────────
export const categoriesApi = {
    list: () => api.get('/api/v1/admin/categories'),

    create: (data: { name: string; image?: string }) =>
        api.post('/api/v1/admin/categories', data),

    update: (categoryId: string, data: { name?: string; image?: string; isActive?: boolean }) =>
        api.put(`/api/v1/admin/categories/${categoryId}`, data),

    delete: (categoryId: string) => api.delete(`/api/v1/admin/categories/${categoryId}`),
};

// ─────────────────────────────────────────────────────────────────────────────
// Orders
// ─────────────────────────────────────────────────────────────────────────────
export interface CreateOrderItem {
    productId: string;
    variantId: string;
    quantity: number;
}

export interface CreateOrderData {
    items: CreateOrderItem[];
    addressId: string;
    couponCode?: string;
}

export const ordersApi = {
    create: (data: CreateOrderData) => api.post('/api/v1/orders', data),

    list: (limit?: number) => {
        const query = limit ? `?limit=${limit}` : '';
        return api.get(`/api/v1/orders${query}`);
    },

    getById: (orderId: string) => api.get(`/api/v1/orders/${orderId}`),

    cancel: (orderId: string) => api.post(`/api/v1/orders/${orderId}/cancel`),

    // Admin only
    updateStatus: (orderId: string, orderStatus: string) =>
        api.put(`/api/v1/orders/${orderId}/status`, { orderStatus }),

    listAll: (params?: { status?: string; limit?: number }) => {
        const query = new URLSearchParams();
        if (params?.status) query.set('status', params.status);
        if (params?.limit) query.set('limit', params.limit.toString());
        const queryStr = query.toString();
        return api.get(`/api/v1/admin/orders${queryStr ? `?${queryStr}` : ''}`);
    },
};

// ─────────────────────────────────────────────────────────────────────────────
// Payments
// ─────────────────────────────────────────────────────────────────────────────
export const paymentsApi = {
    createOrder: (orderId: string) =>
        api.post('/api/v1/payments/create-order', { orderId }),

    verify: (data: { orderId: string; paymentId: string; signature: string }) =>
        api.post('/api/v1/payments/verify', data),
};

// ─────────────────────────────────────────────────────────────────────────────
// Shipping
// ─────────────────────────────────────────────────────────────────────────────
export const shippingApi = {
    createShipment: (orderId: string, dimensions?: { length?: number; breadth?: number; height?: number; weight?: number }) =>
        api.post('/api/v1/shipping/create-shipment', { orderId, ...dimensions }),

    assignAwb: (orderId: string, courierId?: string) =>
        api.post('/api/v1/shipping/assign-awb', { orderId, courierId }),

    fetchLabel: (orderId: string) =>
        api.post('/api/v1/shipping/fetch-label', { orderId }),

    track: (orderId: string) =>
        api.post('/api/v1/shipping/track', { orderId }),
};

// ─────────────────────────────────────────────────────────────────────────────
// Admin
// ─────────────────────────────────────────────────────────────────────────────
export const adminApi = {
    getDashboardStats: () => api.get('/api/v1/admin/dashboard/stats'),

    // Banners
    createBanner: (data: { imageUrl: string; placement: string; link?: string; text?: string }) =>
        api.post('/api/v1/admin/banners', data),

    updateBanner: (bannerId: string, data: any) =>
        api.put(`/api/v1/admin/banners/${bannerId}`, data),

    deleteBanner: (bannerId: string) => api.delete(`/api/v1/admin/banners/${bannerId}`),

    // Coupons
    createCoupon: (data: { code: string; type: 'percentage' | 'flat'; value: number; minOrderValue?: number; expiryDate?: string }) =>
        api.post('/api/v1/admin/coupons', data),

    updateCoupon: (couponId: string, data: any) =>
        api.put(`/api/v1/admin/coupons/${couponId}`, data),

    deleteCoupon: (couponId: string) => api.delete(`/api/v1/admin/coupons/${couponId}`),

    // Config
    getConfig: (configType: string) => api.get(`/api/v1/admin/config/${configType}`),

    updateConfig: (configType: string, data: any) =>
        api.put(`/api/v1/admin/config/${configType}`, data),
};

export default api;
