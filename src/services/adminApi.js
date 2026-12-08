// Các lệnh gọi dành cho trang quản trị. Đăng nhập, đăng xuất dùng chung authApi.
import { request } from './api'

export const adminApi = {
  me: () => request('/admin/me'),
  orders: () => request('/admin/orders'),
  setOrderStatus: (id, status) => request(`/admin/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  products: () => request('/admin/products'),
  saveProduct: (id, product) => request(id ? `/admin/products/${id}` : '/admin/products',
    { method: id ? 'PUT' : 'POST', body: JSON.stringify(product) }),
  uploadImage(file) {
    const body = new FormData()
    body.append('file', file)
    return request('/admin/images', { method: 'POST', body })
  },
}
