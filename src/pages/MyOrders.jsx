import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import { formatPrice, ORDER_STATUS } from '../data/shop'
import { useApp } from '../context/AppContext'
import useAsync from '../hooks/useAsync'
import Loader from '../components/Loader'
import EmptyState from '../components/EmptyState'

// Đơn đã đặt của tài khoản đang đăng nhập: /don-hang
export default function MyOrders({ onLogin }) {
  const { user, refreshUser } = useApp()
  const [attempt, setAttempt] = useState(0)
  // Tải lại khi đăng nhập / đăng xuất. Phụ thuộc cả đối tượng user (không chỉ email)
  // để đăng nhập lại cùng tài khoản sau khi hết phiên cũng tải lại
  const { data: orders, loading, error } = useAsync(() => api.myOrders(), [user, attempt])

  // Server báo hết phiên thì cập nhật lại header, tránh còn hiện tên đã đăng nhập
  useEffect(() => {
    if (error?.status === 401 || error?.status === 403) refreshUser()
  }, [error, refreshUser])

  const content = () => {
    if (user?.admin) {
      return <EmptyState title="Đây là tài khoản quản trị" text="Đơn của khách nằm trong trang quản trị."
        action={<Link to="/quan-tri" className="btn-ghost">Đến trang quản trị</Link>} />
    }
    if (loading) return <Loader />
    if (error) {
      // 401: chưa đăng nhập; 403: phiên đã chuyển sang tài khoản quản trị (ví dụ ở thẻ khác)
      return error.status === 401 || error.status === 403
        ? <EmptyState title="Bạn chưa đăng nhập" text="Đăng nhập để xem các đơn đã đặt."
            action={<button className="btn-primary" onClick={onLogin}>Đăng nhập</button>} />
        : <EmptyState title="Chưa tải được đơn hàng" text="Không kết nối được máy chủ. Bạn thử lại sau chút nhé."
            action={<button className="btn-ghost" onClick={() => setAttempt((n) => n + 1)}>Thử lại</button>} />
    }
    if (orders.length === 0) {
      return <EmptyState title="Chưa có đơn nào" text="Các đơn đặt khi đã đăng nhập sẽ hiện ở đây."
        action={<Link to="/cua-hang" className="btn-ghost">Đến cửa hàng</Link>} />
    }
    return (
      <ul className="mx-auto max-w-2xl space-y-5">
        {orders.map((o) => (
          <li key={o.code} className="card-soft p-5" data-order={o.code}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl">{o.code}</h2>
                <p className="text-xs text-plum/45">{new Date(o.createdAt).toLocaleString('vi-VN')}</p>
              </div>
              <span className="rounded-full border border-gold/50 px-3 py-1 text-xs">{ORDER_STATUS[o.status]}</span>
            </div>
            <ul className="mt-3 text-sm text-plum/75">
              {o.items.map((i) => (<li key={i.name}>{i.name} × {i.quantity} · {formatPrice(i.unitPrice)}</li>))}
            </ul>
            <p className="mt-2 text-sm text-plum/55">Giao tới: {o.address}</p>
            <p className="mt-3 border-t border-gold/20 pt-3 font-serif text-2xl">{formatPrice(o.total)}</p>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="container-x pb-20 pt-32 sm:pt-40">
      <h1 className="h-display mb-10 text-center text-5xl">Đơn của tôi</h1>
      {content()}
    </div>
  )
}
