// Kiểm thử giao diện trên trình duyệt Edge thật (chạy ẩn, điều khiển qua DevTools Protocol).
// Chạy trên backend có dữ liệu TRỐNG (chỉ có hàng mẫu), vì bài thử tạo tài khoản và đơn hàng.
//   node scripts/kiem-thu-giao-dien.mjs <địa-chỉ-web> <mật-khẩu-admin> <thư-mục-ảnh> <file-kết-quả.md>
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [BASE, ADMIN_PASSWORD, SHOTS, OUT] = process.argv.slice(2)
if (!OUT) {
  console.error('Cách chạy: node scripts/kiem-thu-giao-dien.mjs http://localhost:5173 <mật-khẩu> <thư-mục-ảnh> <file.md>')
  process.exit(2)
}
mkdirSync(SHOTS, { recursive: true })

const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
const profile = join(tmpdir(), 'turtle-ui-test')
rmSync(profile, { recursive: true, force: true })
const browser = spawn(edge, ['--headless', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=9340', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let target
for (let i = 0; i < 40 && !target; i++) {
  await sleep(250)
  target = await fetch('http://localhost:9340/json').then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null)
}
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const pending = new Map()
const jsErrors = []
ws.onmessage = (m) => {
  const d = JSON.parse(m.data)
  if (d.id) pending.get(d.id)?.(d)
  if (d.method === 'Runtime.exceptionThrown') jsErrors.push(d.params.exceptionDetails.exception?.description)
}
const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })) })
const js = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value
const waitFor = async (expression) => {
  for (let i = 0; i < 80; i++) { if (await js(expression)) return; await sleep(150) }
  throw new Error(`Chờ quá lâu: ${expression}`)
}
const open = async (path) => { await send('Page.navigate', { url: BASE + path }); await sleep(2200) }
const button = (text, root = 'document') => `[...${root}.querySelectorAll('button,a')].find((e) => e.textContent.trim().startsWith(${JSON.stringify(text)}) && e.offsetParent !== null)`
const click = async (text, root) => { await waitFor(`!!(${button(text, root)})`); await js(`${button(text, root)}.click()`); await sleep(700) }
const type = async (selector, value) => {
  await waitFor(`!!document.querySelector(${JSON.stringify(selector)})`)
  await js(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.focus(); e.select(); })()`)
  await send('Input.insertText', { text: value })
}
const text = () => js(`document.querySelector('main').innerText`)
const size = (width, height, mobile = false) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
const shot = async (name) => {
  await sleep(1200)
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 })
  writeFileSync(join(SHOTS, `${name}.jpg`), Buffer.from(r.result.data, 'base64'))
}
const dialog = `document.querySelector('[role=dialog]')`
const login = async (account, password) => {
  await click('Đăng nhập', `document.querySelector('header')`)
  await type('[role=dialog] input[name=email]', account)
  await type('[role=dialog] input[name=password]', password)
  await click('Đăng nhập', dialog)
  await sleep(1200)
}
const logout = async () => {
  await js(`document.querySelector('header [aria-label^="Tài khoản"]').click()`)
  await click('Đăng xuất', `document.querySelector('header')`)
  await sleep(800)
}

const results = []
async function test(code, name, expected, run) {
  try {
    const { ok, actual } = await run()
    results.push({ code, name, expected, actual, pass: ok })
  } catch (error) {
    results.push({ code, name, expected, actual: `Lỗi khi chạy: ${error.message.slice(0, 150)}`, pass: false })
  }
}
const check = (ok, actual) => ({ ok, actual })

try {
  await send('Runtime.enable')
  await send('Page.enable')
  await size(1280, 800)

  await test('UI-01', 'Mở trang chủ', 'Hiện tiêu đề, không lỗi JavaScript', async () => {
    await open('/')
    await shot('01-trang-chu')
    return check((await text()).length > 200 && jsErrors.length === 0, `Hiển thị đủ, ${jsErrors.length} lỗi JS`)
  })
  await test('UI-02', 'Khách mới mở nhật ký', 'Nhật ký trống, không có mục mẫu', async () => {
    await open('/nhat-ky')
    const empty = (await text()).includes('Cuốn nhật ký còn trống')
    return check(empty, empty ? 'Nhật ký trống' : 'Có mục lạ')
  })
  await test('UI-03', 'Trải 3 lá bài và lưu vào nhật ký', 'Nhật ký có đúng 1 mục', async () => {
    await open('/trai-bai')
    await js(`[...document.querySelectorAll('main button h3')][1].closest('button').click()`)
    await click('Đến bàn bài')
    await click('Xáo bài')
    await waitFor(`!!document.querySelector('[aria-label="Lá bài úp thứ 1"]')`)
    for (const i of [3, 8, 12]) { await js(`document.querySelector('[aria-label="Lá bài úp thứ ${i}"]').click()`); await sleep(350) }
    await click('Lật bài')
    await sleep(3500)
    await js('window.scrollTo(0, 120)')
    await shot('02-trai-bai')
    await click('Lưu vào nhật ký')
    await open('/nhat-ky')
    const count = await js(`document.querySelectorAll('main article').length`)
    return check(count === 1, `${count} mục`)
  })
  await test('UI-04', 'Rút lá bài mỗi ngày', 'Rút được một lá và nhắc quay lại ngày mai', async () => {
    await open('/hang-ngay')
    await click('Rút lá bài')
    await waitFor(`document.querySelector('main').innerText.includes('Hãy quay lại vào ngày mai')`)
    return check(true, 'Rút được')
  })
  await test('UI-05', 'Tìm lá bài trong thư viện', 'Có 78 lá; gõ "moon" lọc ra lá The Moon', async () => {
    await open('/thu-vien')
    const all = (await text()).includes('Tất cả · 78')
    await type('input[type=search]', 'moon')
    await sleep(600)
    const found = await js(`!!document.querySelector('main a[aria-label^="The Moon"]')`)
    return check(all && found, `78 lá: ${all}, tìm thấy: ${found}`)
  })
  await test('UI-06', 'Lọc cửa hàng theo tầm giá', 'Tầm "Sưu tầm" chỉ còn bộ trên 1 triệu', async () => {
    await open('/cua-hang')
    await shot('03-cua-hang')
    const before = await js(`document.querySelectorAll('main li').length`)
    await click('Sưu tầm')
    const after = await js(`document.querySelectorAll('main li').length`)
    return check(before === 5 && after === 1, `${before} bộ → ${after} bộ`)
  })
  await test('UI-07', 'Bộ bài hết hàng', 'Nút thêm vào giỏ bị khóa', async () => {
    await open('/cua-hang/visconti-sforza-tarot')
    const disabled = await js(`${button('Tạm hết hàng')}?.disabled`)
    return check(disabled === true, disabled ? 'Nút bị khóa' : 'Vẫn bấm được')
  })
  await test('UI-08', 'Thêm vào giỏ rồi tải lại trang', 'Giỏ vẫn còn hàng', async () => {
    await open('/cua-hang/rider-waite-mini')
    await shot('04-chi-tiet')
    await click('Thêm vào giỏ')
    await open('/gio-hang')
    const kept = (await text()).includes('Rider-Waite')
    return check(kept, kept ? 'Còn trong giỏ' : 'Mất giỏ')
  })
  await test('UI-09', 'Đặt hàng với số điện thoại sai', 'Báo lỗi, không gửi đơn', async () => {
    await type('input[aria-label="Họ tên"]', 'Khách Thử')
    await type('input[aria-label="Số điện thoại"]', '123')
    await type('input[aria-label="Địa chỉ"]', '1 Đường Thử, Quận 1')
    await click('Đặt hàng')
    const message = await js(`document.querySelector('main [role=alert]')?.textContent || ''`)
    return check(message.includes('Số điện thoại'), message)
  })
  await test('UI-10', 'Đăng ký tài khoản rồi đặt hàng', 'Hiện mã đơn', async () => {
    await open('/gio-hang')
    await click('Đăng nhập', `document.querySelector('header')`)
    await click('Chưa có tài khoản', dialog)
    await type('[role=dialog] input[name=name]', 'Khách Thử')
    await type('[role=dialog] input[name=email]', 'khach@example.com')
    await type('[role=dialog] input[name=password]', 'matkhau1')
    await shot('05-dang-ky')
    await click('Đăng ký', `document.querySelector('[role=dialog] form') || document`)
    await sleep(1500)
    await type('input[aria-label="Số điện thoại"]', '0901234567')
    await type('input[aria-label="Địa chỉ"]', '1 Đường Thử, Quận 1')
    await shot('06-gio-hang')
    await click('Đặt hàng')
    await waitFor(`document.querySelector('main').innerText.includes('Mã đơn')`)
    await shot('07-dat-hang-thanh-cong')
    const code = await js(`document.querySelector('main h1').textContent`)
    return check(/TT[A-Z0-9]{8}/.test(code), code)
  })
  await test('UI-11', 'Xem "Đơn của tôi"', 'Thấy đơn vừa đặt', async () => {
    await open('/don-hang')
    await shot('08-don-cua-toi')
    const count = await js(`document.querySelectorAll('main [data-order]').length`)
    return check(count === 1, `${count} đơn`)
  })
  await test('UI-12', 'Tài khoản khách mở trang quản trị', 'Bị từ chối', async () => {
    await open('/quan-tri')
    const denied = (await text()).includes('không có quyền quản trị')
    return check(denied, denied ? 'Báo không có quyền' : 'Vào được')
  })
  await test('UI-13', 'Quản trị đăng nhập ở hộp đăng nhập chung', 'Tự chuyển sang /quan-tri, thấy đơn', async () => {
    await open('/')
    await logout()
    await login('admin', ADMIN_PASSWORD)
    const path = await js('location.pathname')
    await waitFor(`document.querySelectorAll('main [data-order]').length > 0`)
    await shot('09-quan-tri-don')
    return check(path === '/quan-tri', path)
  })
  await test('UI-14', 'Xác nhận đơn hàng', 'Trạng thái đổi thành "Đã xác nhận"', async () => {
    await click('Xác nhận', `document.querySelector('main [data-order]')`)
    await sleep(1200)
    const card = await js(`document.querySelector('main [data-order]').innerText`)
    return check(card.includes('Đã xác nhận'), card.includes('Đã xác nhận') ? 'Đã xác nhận' : 'Chưa đổi')
  })
  await test('UI-15', 'Mở tab quản lý sản phẩm', 'Thấy 5 sản phẩm mẫu', async () => {
    await click('Sản phẩm', `document.querySelector('main')`)
    await sleep(1200)
    await shot('10-quan-tri-san-pham')
    const count = await js(`[...document.querySelectorAll('main button')].filter((b) => b.textContent.trim() === 'Sửa').length`)
    return check(count === 5, `${count} sản phẩm`)
  })
  await test('UI-16', 'Tên khách chứa mã độc HTML', 'Hiện ra dạng chữ, không chạy mã', async () => {
    await js(`fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      customerName: '<img src=x onerror="window.__xss=1">', phone: '0901234567', address: 'x', items: [{ slug: 'oswald-wirth-tarot', quantity: 1 }] }) }).then((r) => r.status)`)
    await open('/quan-tri')
    await waitFor(`document.querySelectorAll('main [data-order]').length > 1`)
    const ran = await js('window.__xss === 1')
    const shown = (await text()).includes('<img src=x')
    return check(!ran && shown, `mã chạy: ${ran}, hiện dạng chữ: ${shown}`)
  })
  await test('UI-17', 'Màn hình điện thoại 360px', '8 trang không bị tràn ngang', async () => {
    await size(360, 740, true)
    const wide = []
    for (const path of ['/', '/trai-bai', '/thu-vien', '/hang-ngay', '/cua-hang', '/gio-hang', '/nhat-ky', '/quan-tri']) {
      await open(path)
      if (await js('document.documentElement.scrollWidth > window.innerWidth + 1')) wide.push(path)
      if (path === '/cua-hang') await shot('11-dien-thoai')
    }
    return check(wide.length === 0, wide.length ? `Tràn: ${wide.join(', ')}` : 'Không trang nào tràn')
  })
  await test('UI-18', 'Cả phiên thử', 'Không có lỗi JavaScript', async () => check(jsErrors.length === 0, `${jsErrors.length} lỗi`))
} finally {
  await send('Browser.close').catch(() => {})
  ws.close()
  browser.kill()
}

const passed = results.filter((r) => r.pass).length
const lines = [
  '# Kết quả kiểm thử giao diện',
  '',
  `- Thời điểm chạy: ${new Date().toLocaleString('vi-VN')}`,
  '- Môi trường: Microsoft Edge (chạy ẩn), 1280×800 và 360×740, backend dùng database H2 trống chỉ có hàng mẫu',
  '- Lệnh: `node scripts/kiem-thu-giao-dien.mjs <địa-chỉ-web> <mật-khẩu-admin> <thư-mục-ảnh> <file.md>`',
  `- Kết quả: **${passed}/${results.length} đạt**`,
  '',
  '| Mã | Ca kiểm thử | Mong đợi | Thực tế | Kết quả |',
  '|---|---|---|---|---|',
  ...results.map((r) => `| ${r.code} | ${r.name} | ${r.expected.replace(/\|/g, '/')} | ${String(r.actual).replace(/[|\n]/g, ' ')} | ${r.pass ? 'Đạt' : '**Không đạt**'} |`),
  '',
]
writeFileSync(OUT, lines.join('\n'))
console.log(lines.join('\n'))
