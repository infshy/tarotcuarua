import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import { authApi } from '../services/authApi'
import { useApp } from '../context/AppContext'
import { formatPrice } from '../data/shop'
import { MAX_PER_PRODUCT, useCart } from '../context/CartContext'
import useAsync from '../hooks/useAsync'
import Loader from '../components/Loader'
import EmptyState from '../components/EmptyState'
import ProductImage from '../components/ProductImage'

const PHONE = /^(0|\+84)\d{9}$/

// Trang giỏ hàng kèm form đặt hàng: /gio-hang
export default function Cart({ onLogin }) {
  const { items, setQuantity, remove, clear } = useCart()
  const { user, refreshUser } = useApp()
  const [attempt, setAttempt] = useState(0) // tăng để tải lại giá và tồn kho
  const { data: products, loading, error } = useAsync(() => api.getProducts(), [attempt])
  const [form, setForm] = useState({ customerName: '', phone: '', address: '', note: '' })
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [placed, setPlaced] = useState(null) // đơn vừa đặt thành công

  // Đã đăng nhập thì điền sẵn họ tên (vẫn sửa được, ví dụ đặt tặng người khác)
  useEffect(() => {
    if (user && !user.admin) setForm((f) => (f.customerName ? f : { ...f, customerName: user.name }))
  }, [user])

  const field = (name) => ({ name, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) })
  const shell = (children) => <div className="container-x pb-20 pt-32 sm:pt-40">{children}</div>
  const toShop = <Link to="/cua-hang" className="btn-ghost">Đến cửa hàng</Link>

  if (placed) {
    return shell(
      <div className="card-soft mx-auto max-w-lg p-8 text-center">
        <p className="eyebrow mb-4">Đặt hàng thành công</p>
        <h1 className="h-display text-4xl">Mã đơn {placed.code}</h1>
        <ul className="mt-6 space-y-2 text-sm text-plum/75">
          {placed.items.map((i) => (<li key={i.name}>{i.name} × {i.quantity}</li>))}
        </ul>
        <p className="mt-5 font-serif text-3xl">{formatPrice(placed.total)}</p>
        <p className="mt-5 text-sm text-plum/65">Shop sẽ gọi cho bạn để xác nhận đơn và cách thanh toán. Bạn nhớ lưu lại mã đơn.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {user && !user.admin && <Link to="/don-hang" className="btn-primary">Xem đơn của tôi</Link>}
          {toShop}
        </div>
      </div>,
    )
  }

  if (Object.keys(items).length === 0) {
    return shell(<EmptyState title="Giỏ hàng đang trống" text="Chọn một bộ bài hợp với bạn nhé." action={toShop} />)
  }
  if (!products) {
    if (loading) return shell(<Loader />)
    if (error) {
      return shell(<EmptyState title="Chưa tải được giỏ hàng" text="Không kết nối được máy chủ. Bạn thử lại sau chút nhé."
        action={<button className="btn-ghost" onClick={() => setAttempt((n) => n + 1)}>Thử lại</button>} />)
    }
  }

  // Ghép giỏ hàng với dữ liệu mới nhất từ server. product rỗng = đã ngừng bán
  const lines = Object.entries(items).map(([slug, quantity]) => ({ slug, quantity, product: (products || []).find((p) => p.slug === slug) }))
  const blocked = lines.some((l) => !l.product || !l.product.inStock)
  const total = lines.reduce((sum, l) => sum + (l.product ? l.product.price * l.quantity : 0), 0)

  const submit = async (e) => {
    e.preventDefault()
    const phone = form.phone.replace(/[\s.-]/g, '') // cho phép khách gõ "0901 234 567"
    if (!form.customerName.trim() || !form.address.trim()) return setMessage('Bạn điền giúp họ tên và địa chỉ nhé.')
    if (!PHONE.test(phone)) return setMessage('Số điện thoại chưa đúng (ví dụ 0901234567).')
    setMessage('')
    setSending(true) // khóa nút để không gửi đơn hai lần
    try {
      // Phiên có thể đã hết mà trang chưa biết; báo trước để đơn không bị tách khỏi tài khoản
      if (user && !(await authApi.me())) {
        await refreshUser()
        return setMessage('Phiên đăng nhập đã hết. Đăng nhập lại để lưu đơn vào tài khoản, hoặc bấm "Đặt hàng" lần nữa để đặt không cần tài khoản.')
      }
      const order = await api.placeOrder({ ...form, phone, items: lines.map(({ slug, quantity }) => ({ slug, quantity })) })
      setPlaced(order)
      clear()
      window.scrollTo({ top: 0 })
    } catch (err) {
      setMessage(err.detail && (err.status === 409 || err.status === 400) ? err.detail : 'Chưa gửi được đơn. Bạn kiểm tra mạng rồi thử lại.')
      setAttempt((n) => n + 1)
    } finally {
      setSending(false)
    }
  }

  return shell(
    <>
      <h1 className="h-display mb-10 text-center text-5xl">Giỏ hàng</h1>
      <div className="grid items-start gap-8 lg:grid-cols-[1.3fr_1fr]">
        <ul className="space-y-4">
          {lines.map(({ slug, quantity, product }) => (
            <li key={slug} className="card-soft flex gap-4 p-4">
              {product && <ProductImage product={product} className="w-20 shrink-0 self-start" />}
              <div className="min-w-0 flex-1">
                <h2 className="text-xl leading-tight">{product ? product.name : 'Sản phẩm không còn bán'}</h2>
                {product && <p className="mt-1 text-sm text-plum/65">{formatPrice(product.price)}{product.sample ? ' · hàng mẫu' : ''}</p>}
                {product && !product.inStock && <p className="mt-1 text-sm text-[#a2566b]">Đã hết hàng, bạn bỏ khỏi giỏ giúp nhé.</p>}
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {product && (
                    <div className="flex items-center gap-2" role="group" aria-label={`Số lượng ${product.name}`}>
                      <button type="button" className="chip" onClick={() => setQuantity(slug, quantity - 1)} disabled={quantity <= 1} aria-label="Bớt một">−</button>
                      <span className="w-6 text-center text-sm">{quantity}</span>
                      <button type="button" className="chip" onClick={() => setQuantity(slug, quantity + 1)} disabled={quantity >= MAX_PER_PRODUCT} aria-label="Thêm một">+</button>
                    </div>
                  )}
                  <button type="button" className="text-sm text-plum/55 underline hover:text-plum" onClick={() => remove(slug)}>Bỏ khỏi giỏ</button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <form onSubmit={submit} className="card-soft space-y-3 p-6" noValidate>
          <h2 className="text-2xl">Thông tin đặt hàng</h2>
          {!user && (
            <p className="text-sm text-plum/65">
              <button type="button" className="text-gold underline" onClick={onLogin}>Đăng nhập</button> để xem lại đơn sau này, hoặc đặt luôn không cần tài khoản.
            </p>
          )}
          <input className="input" placeholder="Họ tên" aria-label="Họ tên" autoComplete="name" maxLength={100} {...field('customerName')} />
          <input className="input" placeholder="Số điện thoại" aria-label="Số điện thoại" type="tel" autoComplete="tel" maxLength={20} {...field('phone')} />
          <input className="input" placeholder="Địa chỉ" aria-label="Địa chỉ" autoComplete="street-address" maxLength={500} {...field('address')} />
          <textarea className="input" placeholder="Ghi chú (không bắt buộc)" aria-label="Ghi chú" rows={3} maxLength={500} {...field('note')} />
          <div className="flex items-baseline justify-between pt-2">
            <span className="text-sm text-plum/65">Tiền hàng</span>
            <span className="font-serif text-3xl">{formatPrice(total)}</span>
          </div>
          {message && <p className="text-sm text-[#a2566b]" role="alert">{message}</p>}
          <button className="btn-primary w-full" type="submit" disabled={sending || blocked}>{sending ? 'Đang gửi đơn…' : 'Đặt hàng'}</button>
          <p className="text-xs leading-relaxed text-plum/45">Chưa thanh toán trên web. Thông tin của bạn chỉ dùng để xử lý đơn hàng này.</p>
        </form>
      </div>
    </>,
  )
}
