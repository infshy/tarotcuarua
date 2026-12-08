import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import { PRICE_TIERS, formatPrice } from '../data/shop'
import useAsync from '../hooks/useAsync'
import Loader from '../components/Loader'
import EmptyState from '../components/EmptyState'
import ProductImage from '../components/ProductImage'

// Trang danh sách sản phẩm: /cua-hang
export default function Shop() {
  const [attempt, setAttempt] = useState(0) // tăng số này để tải lại khi bấm "Thử lại"
  const { data: products, loading, error } = useAsync(() => api.getProducts(), [attempt])
  const [tierId, setTierId] = useState('all')

  // Lọc ngay trên trình duyệt vì số sản phẩm còn ít
  const tier = PRICE_TIERS.find((t) => t.id === tierId)
  const list = (products || []).filter((p) => tier.match(p.price))

  return (
    <div className="container-x pb-20 pt-32 sm:pt-40">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="eyebrow mb-4">Tarot Shop</p>
        <h1 className="h-display text-5xl sm:text-6xl">Cửa hàng bài Tarot</h1>
        <p className="mt-5 text-plum/70">Chọn một bộ bài đồng hành cùng bạn, chậm rãi và vừa vặn.</p>
      </div>

      <div className="mb-10 flex flex-wrap justify-center gap-2" role="group" aria-label="Lọc theo tầm giá">
        {PRICE_TIERS.map((t) => (
          <button key={t.id} className={`chip ${tierId === t.id ? 'chip-on' : ''}`} onClick={() => setTierId(t.id)}>{t.label}</button>
        ))}
      </div>

      {loading ? <Loader label="Rùa đang bày hàng…" /> : error ? (
        <EmptyState title="Chưa mở được cửa hàng" text="Không kết nối được máy chủ. Bạn thử lại sau chút nhé."
          action={<button className="btn-ghost" onClick={() => setAttempt((n) => n + 1)}>Thử lại</button>} />
      ) : list.length === 0 ? (
        <EmptyState title="Chưa có bộ bài ở tầm giá này" text="Hãy thử tầm giá khác."
          action={<button className="btn-ghost" onClick={() => setTierId('all')}>Xem tất cả</button>} />
      ) : (
        <ul className="grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-3">
          {list.map((p) => (
            <li key={p.slug}>
              <Link to={`/cua-hang/${p.slug}`} className="card-soft card-hover flex h-full flex-col p-3 sm:p-4">
                <ProductImage product={p} />
                <h2 className="mt-4 text-xl leading-tight sm:text-2xl">{p.name}</h2>
                <p className="mt-2 text-plum">{formatPrice(p.price)}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-3 text-xs text-plum/55">
                  {p.sample && <span className="rounded-full border border-gold/50 px-3 py-0.5">Hàng mẫu</span>}
                  {!p.inStock && <span className="rounded-full border border-plum/20 px-3 py-0.5">Hết hàng</span>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
