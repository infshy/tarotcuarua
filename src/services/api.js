// Lớp truy cập dữ liệu.
// - Cửa hàng: gọi backend Spring Boot (thư mục backend/) qua request().
// - Lá bài, bài viết: vẫn dùng dữ liệu có sẵn trong frontend.
import { CARDS, getCard } from '../data/cards'
import { KNOWLEDGE } from '../data/content'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'
export async function request(path, options = {}) {
  const headers = {}
  // Chuỗi là JSON; URLSearchParams và FormData thì để trình duyệt tự đặt Content-Type
  if (typeof options.body === 'string') headers['Content-Type'] = 'application/json'
  // Chống CSRF: gửi lại mã server đặt trong cookie (cần cho các thao tác quản trị)
  const token = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/)
  if (token && options.method && options.method !== 'GET') headers['X-XSRF-TOKEN'] = decodeURIComponent(token[1])

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  if (!res.ok) {
    // Gắn mã lỗi và lời giải thích của server (trường detail) để trang hiển thị đúng thông báo
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(`API ${res.status}`), { status: res.status, detail: body.detail })
  }
  return res.status === 204 ? null : res.json()
}

const delay = (ms = 450) => new Promise((r) => setTimeout(r, ms))

export const api = {
  async getCards() { await delay(); return CARDS },
  async getCard(id) { await delay(300); return getCard(id) || null },
  async getArticles() { await delay(250); return KNOWLEDGE },
  getProducts: () => request('/products'),
  getProduct: (slug) => request(`/products/${encodeURIComponent(slug)}`),
  placeOrder: (order) => request('/orders', { method: 'POST', body: JSON.stringify(order) }),
  myOrders: () => request('/account/orders'),
}

// ---- Tiện ích dùng chung cho rút bài ----
export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) }
  return Math.abs(h)
}

/** Lá bài gợi ý của ngày – cố định theo ngày (xem trước, trước khi người dùng rút). */
export function cardOfDay(key = todayKey()) {
  const h = hash(key)
  return { cardId: CARDS[h % CARDS.length].id, reversed: h % 5 === 0, date: key }
}

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const drawDeck = () => shuffle(CARDS.map((c) => ({ cardId: c.id, reversed: Math.random() < 0.3 })))
