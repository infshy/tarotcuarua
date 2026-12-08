// Tài khoản (khách và quản trị dùng chung). Đăng nhập được giữ bằng cookie phiên do server cấp.
import { request } from './api'

export const authApi = {
  me: () => request('/auth/me'), // null nếu chưa đăng nhập
  async login(email, password) {
    await request('/auth/me').catch(() => {}) // lấy cookie chống CSRF trước khi gửi
    await request('/auth/login', { method: 'POST', body: new URLSearchParams({ username: email, password }) })
    return request('/auth/me') // sau đăng nhập server đổi mã CSRF, gọi lại để nhận mã mới
  },
  async register(name, email, password) {
    await request('/auth/me').catch(() => {})
    await request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) })
    return this.login(email, password) // đăng ký xong thì đăng nhập luôn
  },
  async logout() {
    await request('/auth/logout', { method: 'POST' })
    await request('/auth/me').catch(() => {})
  },
}
