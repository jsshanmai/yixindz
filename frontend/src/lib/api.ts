// API服务层 - 统一调用后端接口

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// 获取token
const getToken = () => localStorage.getItem('token');

// 通用请求方法
async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const fullUrl = `${API_BASE_URL}${url}`;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(fullUrl, {
    ...options,
    headers,
  });
  
  const data = await response.json();
  
  if (!response.ok || data.code !== 200) {
    throw new Error(data.message || '请求失败');
  }
  
  return data.data;
}

// GET请求
const get = <T>(url: string) => request<T>(url, { method: 'GET' });

// POST请求
const post = <T>(url: string, body?: any) => 
  request<T>(url, { 
    method: 'POST', 
    body: body ? JSON.stringify(body) : undefined 
  });

// PUT请求
const put = <T>(url: string, body?: any) => 
  request<T>(url, { 
    method: 'PUT', 
    body: body ? JSON.stringify(body) : undefined 
  });

// DELETE请求
const del = <T>(url: string) => request<T>(url, { method: 'DELETE' });

// ==================== 认证相关 ====================
export const AuthAPI = {
  login: (username: string, password: string) => 
    post('/auth/login', { username, password }),
  
  register: (data: { username: string; password: string; realName?: string; phone?: string; email?: string; inviteCode: string }) => 
    post('/auth/register', data),
  
  getCurrentUser: () => get('/auth/info'),
  
  changePassword: (oldPassword: string, newPassword: string) => 
    post('/auth/password', null),
};

// ==================== 订单相关 ====================
export const OrderAPI = {
  create: (data: any) => post('/orders', data),
  
  getList: (params?: { status?: string; keyword?: string; current?: number; size?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.status && params.status !== 'all') searchParams.append('status', params.status);
    if (params?.keyword) searchParams.append('keyword', params.keyword);
    if (params?.current) searchParams.append('current', String(params.current));
    if (params?.size) searchParams.append('size', String(params.size));
    const query = searchParams.toString();
    return get(`/orders${query ? '?' + query : ''}`);
  },
  
  getAll: () => get('/orders/list'),
  
  getById: (id: string) => get(`/orders/${id}`),
  
  updateStatus: (id: string, status: string) => 
    put(`/orders/${id}/status?status=${status}`),
  
  audit: (id: string) => post(`/orders/${id}/audit`),
  
  delete: (id: string) => del(`/orders/${id}`),
  
  reorder: (id: string) => post(`/orders/${id}/reorder`),
};

// ==================== 品类相关 ====================
export const CategoryAPI = {
  getAll: () => get('/categories'),
  getActive: () => get('/categories/active'),
  getById: (id: string) => get(`/categories/${id}`),
  create: (data: any) => post('/categories', data),
  update: (id: string, data: any) => put(`/categories/${id}`, data),
  delete: (id: string) => del(`/categories/${id}`),
  
  // 子品类
  getSubCategories: (categoryId: string) => get(`/categories/${categoryId}/sub`),
  createSubCategory: (categoryId: string, data: any) => post(`/categories/${categoryId}/sub`, data),
  updateSubCategory: (id: string, data: any) => put(`/categories/sub/${id}`, data),
  deleteSubCategory: (id: string) => del(`/categories/sub/${id}`),
};

// ==================== 款式相关 ====================
export const ProductAPI = {
  getAll: () => get('/products'),
  getActive: () => get('/products/active'),
  getById: (id: string) => get(`/products/${id}`),
  getByCategory: (categoryId: string) => get(`/products/category/${categoryId}`),
  getByCategoryAndSub: (categoryId: string, subCategoryId: string) => 
    get(`/products/category/${categoryId}/sub/${subCategoryId}`),
  create: (data: any) => post('/products', data),
  update: (id: string, data: any) => put(`/products/${id}`, data),
  delete: (id: string) => del(`/products/${id}`),
  toggleStatus: (id: string) => post(`/products/${id}/toggle`),
};

// ==================== 面料相关 ====================
export const FabricAPI = {
  getAll: () => get('/fabrics'),
  getActive: () => get('/fabrics/active'),
  getById: (id: string) => get(`/fabrics/${id}`),
  getByCategory: (category: string) => get(`/fabrics/category/${category}`),
  getCategories: () => get('/fabrics/categories'),
  create: (data: any) => post('/fabrics', data),
  update: (id: string, data: any) => put(`/fabrics/${id}`, data),
  delete: (id: string) => del(`/fabrics/${id}`),
  toggleStatus: (id: string) => post(`/fabrics/${id}/toggle`),
};

// ==================== 辅料相关 ====================
export const AccessoryAPI = {
  getAll: () => get('/accessories'),
  getActive: () => get('/accessories/active'),
  getById: (id: string) => get(`/accessories/${id}`),
  getByCategory: (category: string) => get(`/accessories/category/${category}`),
  getCategories: () => get('/accessories/categories'),
  create: (data: any) => post('/accessories', data),
  update: (id: string, data: any) => put(`/accessories/${id}`, data),
  delete: (id: string) => del(`/accessories/${id}`),
  toggleStatus: (id: string) => post(`/accessories/${id}/toggle`),
};

// ==================== 门店相关 ====================
export const StoreAPI = {
  getAll: () => get('/stores'),
  getPage: (current: number = 1, size: number = 10) => 
    get(`/stores/page?current=${current}&size=${size}`),
  getById: (id: string) => get(`/stores/${id}`),
  create: (data: any) => post('/stores', data),
  update: (id: string, data: any) => put(`/stores/${id}`, data),
  delete: (id: string) => del(`/stores/${id}`),
  recharge: (id: string, amount: number) => 
    post(`/stores/${id}/recharge?amount=${amount}`),
};

// ==================== 员工相关 ====================
export const EmployeeAPI = {
  getAll: () => get('/employees'),
  getById: (id: string) => get(`/employees/${id}`),
  getByStore: (storeId: string) => get(`/employees/store/${storeId}`),
  create: (data: any) => post('/employees', data),
  update: (id: string, data: any) => put(`/employees/${id}`, data),
  delete: (id: string) => del(`/employees/${id}`),
};

// ==================== 工序相关 ====================
export const ProcessAPI = {
  getAll: () => get('/processes'),
  getById: (id: string) => get(`/processes/${id}`),
  getByCategory: (categoryId: string) => get(`/processes/category/${categoryId}`),
  create: (data: any) => post('/processes', data),
  update: (id: string, data: any) => put(`/processes/${id}`, data),
  delete: (id: string) => del(`/processes/${id}`),
};

// ==================== 邀请码相关 ====================
export const InviteCodeAPI = {
  getAll: () => get('/invite-codes'),
  getById: (id: string) => get(`/invite-codes/${id}`),
  create: (data: any) => post('/invite-codes', data),
  delete: (id: string) => del(`/invite-codes/${id}`),
  validate: (code: string) => get(`/invite-codes/validate/${code}`),
};
