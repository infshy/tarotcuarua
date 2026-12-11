// Kiểm thử API theo yêu cầu: chức năng, dữ liệu, phân quyền, tích hợp.
// Chạy trên backend có dữ liệu TRỐNG (chỉ có hàng mẫu), vì bài thử tạo tài khoản, đơn hàng và sản phẩm.
//   node scripts/kiem-thu-api.mjs <địa-chỉ> <mật-khẩu-admin> [file-kết-quả.md]
import { writeFileSync } from 'node:fs'

const [BASE = 'http://localhost:8081', ADMIN_PASSWORD, OUT] = process.argv.slice(2)
if (!ADMIN_PASSWORD) {
  console.error('Thiếu mật khẩu admin. Cách chạy: node scripts/kiem-thu-api.mjs http://localhost:8081 <mật-khẩu>')
  process.exit(2)
}

/** Một "trình duyệt": giữ cookie phiên và mã chống CSRF riêng. */
function client() {
  const cookies = {}
  async function call(method, path, { json, form, file, csrf = true } = {}) {
    const headers = {}
    const cookie = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ')
    if (cookie) headers.cookie = cookie
    if (csrf && cookies['XSRF-TOKEN'] && method !== 'GET') headers['X-XSRF-TOKEN'] = cookies['XSRF-TOKEN']
    let body
    if (json) { headers['content-type'] = 'application/json'; body = JSON.stringify(json) }
    if (form) body = new URLSearchParams(form)
    if (file) { body = new FormData(); body.append('file', new Blob([file.bytes]), file.name) }
    const started = performance.now()
    const res = await fetch(`${BASE}/api${path}`, { method, headers, body })
    const ms = performance.now() - started
    for (const line of res.headers.getSetCookie()) {
      const [name, value] = line.split(';')[0].split('=')
      if (value) cookies[name] = value
      else delete cookies[name]
    }
    const text = await res.text()
    let data = null
    try { data = text ? JSON.parse(text) : null } catch { data = text }
    return { status: res.status, data, ms }
  }
  return {
    call,
    async login(username, password) {
      await call('GET', '/auth/me')
      const result = await call('POST', '/auth/login', { form: { username, password } })
      await call('GET', '/auth/me')
      return result
    },
  }
}

const results = []
async function test(id, group, name, expected, run) {
  try {
    const { ok, actual } = await run()
    results.push({ id, group, name, expected, actual, pass: ok })
  } catch (error) {
    results.push({ id, group, name, expected, actual: `Lỗi khi chạy: ${error.message}`, pass: false })
  }
}
const check = (ok, actual) => ({ ok, actual })

const guest = client()
const admin = client()
const alice = client()
const bob = client()
const order = (slug, quantity, extra = {}) => ({
  customerName: 'Khách Thử', phone: '0901234567', address: '1 Đường Thử', items: [{ slug, quantity }], ...extra,
})
const adminProducts = async () => (await admin.call('GET', '/admin/products')).data
const stockOf = async (slug) => (await adminProducts()).find((p) => p.slug === slug).stock

for (let i = 0; i < 60; i++) {
  try { await guest.call('GET', '/products'); break } catch { await new Promise((r) => setTimeout(r, 1000)) }
}
await admin.login('admin', ADMIN_PASSWORD)

// ---------- Sản phẩm ----------
await test('TC-01', 'Sản phẩm', 'Xem danh sách bộ bài đang bán', '200, giá tăng dần, không lộ số tồn kho', async () => {
  const r = await guest.call('GET', '/products')
  const prices = r.data.map((p) => p.price)
  const sorted = prices.every((p, i) => i === 0 || prices[i - 1] <= p)
  return check(r.status === 200 && sorted && !r.data.some((p) => 'stock' in p), `${r.status}, ${r.data.length} sản phẩm, sắp xếp: ${sorted}`)
})
await test('TC-02', 'Sản phẩm', 'Xem sản phẩm không tồn tại', '404', async () => {
  const r = await guest.call('GET', '/products/khong-co')
  return check(r.status === 404, `${r.status}`)
})
await test('TC-03', 'Sản phẩm', 'Đường dẫn chứa ký tự chèn SQL', 'Không lỗi máy chủ, trả 4xx', async () => {
  const r = await guest.call('GET', `/products/${encodeURIComponent("x' OR '1'='1")}`)
  return check(r.status >= 400 && r.status < 500, `${r.status}`)
})

// ---------- Đặt hàng ----------
await test('TC-04', 'Đặt hàng', 'Đặt hàng không cần đăng nhập, gửi kèm giá giả', '201, tổng tiền tính theo giá trong database', async () => {
  const before = await stockOf('rider-waite-mini')
  const r = await guest.call('POST', '/orders', { json: order('rider-waite-mini', 2, { total: 1, items: [{ slug: 'rider-waite-mini', quantity: 2, unitPrice: 1 }] }) })
  const after = await stockOf('rider-waite-mini')
  return check(r.status === 201 && r.data.total === 900000 && after === before - 2, `${r.status}, tổng ${r.data.total}, tồn ${before} → ${after}`)
})
await test('TC-05', 'Đặt hàng', 'Số điện thoại sai định dạng', '400', async () => {
  const r = await guest.call('POST', '/orders', { json: order('rider-waite-mini', 1, { phone: '12345' }) })
  return check(r.status === 400, `${r.status}`)
})
await test('TC-06', 'Đặt hàng', 'Giỏ hàng rỗng', '400', async () => {
  const r = await guest.call('POST', '/orders', { json: order('rider-waite-mini', 1, { items: [] }) })
  return check(r.status === 400, `${r.status}`)
})
await test('TC-07', 'Đặt hàng', 'Đặt quá 10 bộ một loại', '400', async () => {
  const r = await guest.call('POST', '/orders', { json: order('rider-waite-smith-ban-in-viet', 11) })
  return check(r.status === 400, `${r.status}`)
})
await test('TC-08', 'Đặt hàng', 'Một món hết hàng trong đơn hai món', '409 và không trừ kho món còn hàng', async () => {
  const before = await stockOf('rider-waite-tieu-chuan')
  const r = await guest.call('POST', '/orders', { json: order('rider-waite-tieu-chuan', 1, { items: [
    { slug: 'rider-waite-tieu-chuan', quantity: 1 }, { slug: 'visconti-sforza-tarot', quantity: 1 }] }) })
  const after = await stockOf('rider-waite-tieu-chuan')
  return check(r.status === 409 && before === after, `${r.status}, tồn ${before} → ${after}`)
})

// ---------- Tài khoản ----------
const register = (c, email, password) => c.call('GET', '/auth/me').then(() => c.call('POST', '/auth/register', { json: { name: 'Khách Thử', email, password } }))
await test('TC-09', 'Tài khoản', 'Đăng ký hợp lệ (email viết hoa)', '201, email được lưu chữ thường', async () => {
  const r = await register(alice, 'An@Example.com', 'matkhau1')
  return check(r.status === 201 && r.data.email === 'an@example.com', `${r.status}, ${r.data.email}`)
})
await test('TC-10', 'Tài khoản', 'Đăng ký trùng email', '409', async () => {
  const r = await register(client(), 'an@example.com', 'matkhau2')
  return check(r.status === 409, `${r.status}`)
})
await test('TC-11', 'Tài khoản', 'Mật khẩu dưới 6 ký tự', '400', async () => {
  const r = await register(client(), 'ngan@example.com', '123')
  return check(r.status === 400, `${r.status}`)
})
await test('TC-12', 'Tài khoản', 'Đăng nhập sai mật khẩu', '401', async () => {
  const r = await client().login('an@example.com', 'sai-mat-khau')
  return check(r.status === 401, `${r.status}`)
})
await test('TC-13', 'Tài khoản', 'Đăng nhập đúng rồi hỏi thông tin', '204, sau đó trả tên và admin = false', async () => {
  const r = await alice.login('AN@example.com', 'matkhau1')
  const me = await alice.call('GET', '/auth/me')
  return check(r.status === 204 && me.data?.admin === false, `${r.status}, admin = ${me.data?.admin}`)
})
await test('TC-14', 'Tài khoản', 'Khách chưa đăng nhập hỏi thông tin', '204 (không có nội dung)', async () => {
  const r = await guest.call('GET', '/auth/me')
  return check(r.status === 204, `${r.status}`)
})
await test('TC-15', 'Tài khoản', 'Mỗi khách chỉ thấy đơn của mình', 'A thấy 1 đơn, B thấy 0 đơn', async () => {
  await alice.call('POST', '/orders', { json: order('oswald-wirth-tarot', 1) })
  await register(bob, 'binh@example.com', 'matkhau1')
  await bob.login('binh@example.com', 'matkhau1')
  const a = await alice.call('GET', '/account/orders')
  const b = await bob.call('GET', '/account/orders')
  return check(a.data.length === 1 && b.data.length === 0, `A: ${a.data.length}, B: ${b.data.length}`)
})
await test('TC-16', 'Tài khoản', 'Đăng xuất rồi xem đơn', '401', async () => {
  await bob.call('POST', '/auth/logout')
  const r = await bob.call('GET', '/account/orders')
  return check(r.status === 401, `${r.status}`)
})

// ---------- Phân quyền ----------
await test('TC-17', 'Phân quyền', 'Chưa đăng nhập gọi API quản trị', '401', async () => {
  const r = await guest.call('GET', '/admin/orders')
  return check(r.status === 401, `${r.status}`)
})
await test('TC-18', 'Phân quyền', 'Tài khoản khách gọi API quản trị', '403', async () => {
  const r = await alice.call('GET', '/admin/orders')
  return check(r.status === 403, `${r.status}`)
})
await test('TC-19', 'Phân quyền', 'Quản trị đăng nhập chung một đường dẫn', 'admin = true', async () => {
  const me = await admin.call('GET', '/auth/me')
  return check(me.data?.admin === true, `admin = ${me.data?.admin}`)
})
await test('TC-20', 'Phân quyền', 'Sửa dữ liệu quản trị nhưng thiếu mã CSRF', '403', async () => {
  const r = await admin.call('POST', '/admin/products', { csrf: false, json: {} })
  return check(r.status === 403, `${r.status}`)
})

// ---------- Quản trị đơn hàng ----------
const newOrderId = async (slug, quantity) => {
  const placed = await guest.call('POST', '/orders', { json: order(slug, quantity) })
  return (await admin.call('GET', '/admin/orders')).data.find((o) => o.code === placed.data.code).id
}
const setStatus = (id, status) => admin.call('PUT', `/admin/orders/${id}/status`, { json: { status } })
await test('TC-21', 'Đơn hàng', 'Chuyển trạng thái Mới → Đã xác nhận → Hoàn tất', '204 cả hai bước', async () => {
  const id = await newOrderId('rider-waite-smith-ban-in-viet', 1)
  const a = await setStatus(id, 'CONFIRMED')
  const b = await setStatus(id, 'DONE')
  return check(a.status === 204 && b.status === 204, `${a.status}, ${b.status}`)
})
await test('TC-22', 'Đơn hàng', 'Hủy đơn đã hoàn tất', '409', async () => {
  const done = (await admin.call('GET', '/admin/orders')).data.find((o) => o.status === 'DONE')
  const r = await setStatus(done.id, 'CANCELLED')
  return check(r.status === 409, `${r.status}`)
})
await test('TC-23', 'Đơn hàng', 'Hủy đơn hai lần', 'Lần 1 trả hàng về kho, lần 2 bị 409', async () => {
  const before = await stockOf('rider-waite-smith-ban-in-viet')
  const id = await newOrderId('rider-waite-smith-ban-in-viet', 2)
  const first = await setStatus(id, 'CANCELLED')
  const second = await setStatus(id, 'CANCELLED')
  const after = await stockOf('rider-waite-smith-ban-in-viet')
  return check(first.status === 204 && second.status === 409 && before === after, `${first.status}, ${second.status}, tồn ${before} → ${after}`)
})

// ---------- Quản trị sản phẩm ----------
const product = { slug: 'bo-bai-thu', name: 'Bộ bài thử', description: 'Mô tả', price: 250000, stock: 3, imageUrl: '', sample: false, active: true }
await test('TC-24', 'Sản phẩm', 'Thêm sản phẩm mới', '201 và hiện trên cửa hàng', async () => {
  const r = await admin.call('POST', '/admin/products', { json: product })
  const shown = await guest.call('GET', '/products/bo-bai-thu')
  return check(r.status === 201 && shown.status === 200, `${r.status}, cửa hàng ${shown.status}`)
})
await test('TC-25', 'Sản phẩm', 'Trùng đường dẫn sản phẩm', '409', async () => {
  const r = await admin.call('POST', '/admin/products', { json: product })
  return check(r.status === 409, `${r.status}`)
})
await test('TC-26', 'Sản phẩm', 'Ẩn sản phẩm', 'Cửa hàng trả 404, quản trị vẫn thấy', async () => {
  const mine = (await adminProducts()).find((p) => p.slug === 'bo-bai-thu')
  const r = await admin.call('PUT', `/admin/products/${mine.id}`, { json: { ...product, active: false } })
  const shown = await guest.call('GET', '/products/bo-bai-thu')
  const kept = (await adminProducts()).some((p) => p.slug === 'bo-bai-thu')
  return check(r.status === 200 && shown.status === 404 && kept, `${r.status}, cửa hàng ${shown.status}, còn trong quản trị: ${kept}`)
})
await test('TC-27', 'Sản phẩm', 'Ảnh trỏ ra trang web khác', '400', async () => {
  const r = await admin.call('POST', '/admin/products', { json: { ...product, slug: 'anh-ngoai', imageUrl: 'https://example.com/a.jpg' } })
  return check(r.status === 400, `${r.status}`)
})
await test('TC-28', 'Tải ảnh', 'File giả đuôi .jpg', '400', async () => {
  const r = await admin.call('POST', '/admin/images', { file: { name: 'a.jpg', bytes: Buffer.from('khong phai anh') } })
  return check(r.status === 400, `${r.status}`)
})
await test('TC-29', 'Tải ảnh', 'Ảnh PNG thật', '201 và tải lại được', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  const r = await admin.call('POST', '/admin/images', { file: { name: 'a.png', bytes: png } })
  const got = await fetch(`${BASE}${r.data.url}`)
  return check(r.status === 201 && got.status === 200, `${r.status}, tải lại ${got.status}`)
})

// ---------- Phi chức năng ----------
await test('TC-30', 'Hiệu năng', '100 lượt xem danh sách sản phẩm liên tiếp', '95% trả về dưới 500 ms', async () => {
  const times = []
  for (let i = 0; i < 100; i++) times.push((await guest.call('GET', '/products')).ms)
  times.sort((a, b) => a - b)
  return check(times[94] < 500, `trung vị ${times[49].toFixed(1)} ms, p95 ${times[94].toFixed(1)} ms (máy phát triển, 1 người dùng)`)
})
await test('TC-31', 'Bảo mật', 'Dò mật khẩu: 20 lần đăng nhập sai liên tiếp', 'Bị chặn hoặc làm chậm', async () => {
  const c = client()
  const statuses = []
  for (let i = 0; i < 20; i++) statuses.push((await c.login('admin', `sai-${i}`)).status)
  return check(statuses.includes(429), `cả 20 lần đều trả ${[...new Set(statuses)].join(', ')}, không có giới hạn`)
})

const passed = results.filter((r) => r.pass).length
const lines = [
  '# Kết quả kiểm thử API',
  '',
  `- Thời điểm chạy: ${new Date().toLocaleString('vi-VN')}`,
  `- Môi trường: backend trên máy phát triển, database H2 trống chỉ có hàng mẫu`,
  `- Lệnh: \`node scripts/kiem-thu-api.mjs <địa-chỉ> <mật-khẩu-admin>\``,
  `- Kết quả: **${passed}/${results.length} đạt**`,
  '',
  '| Mã | Nhóm | Ca kiểm thử | Mong đợi | Thực tế | Kết quả |',
  '|---|---|---|---|---|---|',
  ...results.map((r) => `| ${r.id} | ${r.group} | ${r.name} | ${r.expected} | ${r.actual} | ${r.pass ? 'Đạt' : '**Không đạt**'} |`),
  '',
]
if (OUT) writeFileSync(OUT, lines.join('\n'))
console.log(lines.join('\n'))
