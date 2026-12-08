import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../../services/adminApi'
import { useApp } from '../../context/AppContext'
import Loader from '../../components/Loader'
import EmptyState from '../../components/EmptyState'
import OrdersPanel from './OrdersPanel'
import ProductsPanel from './ProductsPanel'

// Trang quản trị: /quan-tri. Đăng nhập bằng hộp đăng nhập chung của web.
export default function AdminPage({ onLogin }) {
  const [status, setStatus] = useState('checking') // checking | guest | admin | offline
  const [tab, setTab] = useState('orders')
  const [message, setMessage] = useState('')
  const { user, refreshUser, logout } = useApp()

  const check = useCallback(() => {
    // 401: chưa đăng nhập; 403: đang đăng nhập bằng tài khoản khách
    adminApi.me().then(() => { setStatus('admin'); setMessage('') })
      .catch((e) => setStatus([401, 403].includes(e.status) ? 'guest' : 'offline'))
  }, [])
  // Kiểm tra lại mỗi khi đăng nhập / đăng xuất
  useEffect(() => { check() }, [check, user])

  // Các bảng bên trong gọi hàm này khi server báo phiên đăng nhập đã hết
  const onExpired = useCallback(() => {
    setStatus('guest')
    setMessage('Phiên đăng nhập đã hết, bạn đăng nhập lại nhé.')
    refreshUser()
  }, [refreshUser])

  return (
    <div className="container-x pb-20 pt-32 sm:pt-40">
      <h1 className="h-display mb-10 text-center text-5xl">Quản trị cửa hàng</h1>

      {status === 'checking' && <Loader />}

      {status === 'offline' && (
        <div className="text-center">
          <p className="mb-4 text-plum/65">Không kết nối được máy chủ (backend đã chạy chưa?).</p>
          <button className="btn-ghost" onClick={() => { setStatus('checking'); check() }}>Thử lại</button>
        </div>
      )}

      {status === 'guest' && (
        <EmptyState title={user && !user.admin ? 'Tài khoản này không có quyền quản trị' : 'Bạn chưa đăng nhập'}
          text={message || 'Đăng nhập bằng tài khoản quản trị để tiếp tục.'}
          action={<button className="btn-primary" onClick={onLogin}>Đăng nhập</button>} />
      )}

      {status === 'admin' && (
        <>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button className={`chip ${tab === 'orders' ? 'chip-on' : ''}`} onClick={() => setTab('orders')}>Đơn hàng</button>
              <button className={`chip ${tab === 'products' ? 'chip-on' : ''}`} onClick={() => setTab('products')}>Sản phẩm</button>
            </div>
            <button className="text-sm text-plum/55 underline hover:text-plum" onClick={logout}>Đăng xuất</button>
          </div>
          {tab === 'orders' ? <OrdersPanel onExpired={onExpired} /> : <ProductsPanel onExpired={onExpired} />}
        </>
      )}
    </div>
  )
}
