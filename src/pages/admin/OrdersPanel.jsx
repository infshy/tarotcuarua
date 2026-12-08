import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../../services/adminApi'
import { formatPrice, ORDER_STATUS as STATUS } from '../../data/shop'

// Nút nào hiện ở trạng thái nào (khớp với luật trong OrderStatus.java)
const ACTIONS = {
  NEW: [['CONFIRMED', 'Xác nhận'], ['CANCELLED', 'Hủy đơn']],
  CONFIRMED: [['DONE', 'Hoàn tất'], ['CANCELLED', 'Hủy đơn']],
}

export default function OrdersPanel({ onExpired }) {
  const [orders, setOrders] = useState(null)
  const [filter, setFilter] = useState('all')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const fail = useCallback((err) => {
    if (err.status === 401 || err.status === 403) onExpired()
    else setMessage(err.detail || 'Không thực hiện được. Bạn thử tải lại.')
  }, [onExpired])

  const load = useCallback(() => adminApi.orders().then(setOrders).catch(fail), [fail])
  useEffect(() => { load() }, [load])

  const change = async (order, status) => {
    if (status === 'CANCELLED' && !window.confirm(`Hủy đơn ${order.code}? Hàng sẽ được trả về kho.`)) return
    setBusy(true)
    setMessage('')
    await adminApi.setOrderStatus(order.id, status).catch(fail)
    await load()
    setBusy(false)
  }

  if (!orders) return <p className="text-center text-plum/55">{message || 'Đang tải đơn hàng…'}</p>
  const list = orders.filter((o) => filter === 'all' || o.status === filter)

  return (
    <section>
      <div className="mb-5 flex flex-wrap gap-2">
        {[['all', 'Tất cả'], ...Object.entries(STATUS)].map(([id, label]) => (
          <button key={id} className={`chip ${filter === id ? 'chip-on' : ''}`} onClick={() => setFilter(id)}>
            {label} · {id === 'all' ? orders.length : orders.filter((o) => o.status === id).length}
          </button>
        ))}
        <button className="chip" onClick={() => { setMessage(''); load() }}>↻ Tải lại</button>
      </div>
      {message && <p className="mb-4 text-sm text-[#a2566b]" role="alert">{message}</p>}
      {list.length === 0 && <p className="py-10 text-center text-plum/55">Chưa có đơn nào.</p>}

      <ul className="grid gap-5 lg:grid-cols-2">
        {list.map((o) => (
          <li key={o.id} className="card-soft p-5" data-order={o.code}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl">{o.code}</h2>
                <p className="text-xs text-plum/45">{new Date(o.createdAt).toLocaleString('vi-VN')}</p>
              </div>
              <span className="rounded-full border border-gold/50 px-3 py-1 text-xs">{STATUS[o.status]}</span>
            </div>
            <div className="mt-3 text-sm leading-relaxed">
              <p>{o.customerName} · <a className="underline" href={`tel:${o.phone}`}>{o.phone}</a></p>
              <p className="text-plum/65">{o.address}</p>
              {o.note && <p className="italic text-plum/65">Ghi chú: {o.note}</p>}
              <p className="text-xs text-plum/45">{o.accountEmail ? `Tài khoản: ${o.accountEmail}` : 'Khách không đăng nhập'}</p>
            </div>
            <ul className="mt-3 border-t border-gold/20 pt-3 text-sm text-plum/75">
              {o.items.map((i) => (<li key={i.name}>{i.name} × {i.quantity} · {formatPrice(i.unitPrice)}</li>))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="font-serif text-2xl">{formatPrice(o.total)}</span>
              <div className="flex gap-2">
                {(ACTIONS[o.status] || []).map(([status, label]) => (
                  <button key={status} className="chip" disabled={busy} onClick={() => change(o, status)}>{label}</button>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
