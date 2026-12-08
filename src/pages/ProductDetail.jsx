import { Link, useParams } from 'react-router-dom'
import { api } from '../services/api'
import { formatPrice } from '../data/shop'
import useAsync from '../hooks/useAsync'
import Loader from '../components/Loader'
import EmptyState from '../components/EmptyState'
import ProductImage from '../components/ProductImage'
import { useCart } from '../context/CartContext'

// Trang chi tiết một sản phẩm: /cua-hang/:slug
export default function ProductDetail() {
  const { slug } = useParams()
  const { items, add } = useCart()
  const { data: product, loading, error } = useAsync(() => api.getProduct(slug), [slug])
  const back = <Link to="/cua-hang" className="btn-ghost">Về cửa hàng</Link>

  if (loading) return <div className="pt-32"><Loader /></div>
  if (error) {
    const notFound = error.status === 404
    return (
      <div className="container-x pb-20 pt-32">
        <EmptyState title={notFound ? 'Không tìm thấy sản phẩm' : 'Chưa tải được sản phẩm'}
          text={notFound ? 'Có thể bộ bài này không còn bán.' : 'Không kết nối được máy chủ. Bạn thử lại sau chút nhé.'} action={back} />
      </div>
    )
  }

  return (
    <div className="container-x grid gap-10 pb-20 pt-32 sm:pt-40 md:grid-cols-2">
      <div className="mx-auto w-full max-w-md">
        <ProductImage product={product} />
        <p className="mt-3 text-center text-xs text-plum/45">
          {product.imageUrl && product.sample ? 'Ảnh minh họa lá bài, không phải ảnh hộp thật.' : !product.imageUrl ? 'Chưa có ảnh sản phẩm.' : ''}
        </p>
      </div>
      <div>
        <p className="eyebrow mb-4">{product.sample ? 'Hàng mẫu' : 'Bộ bài Tarot'}</p>
        <h1 className="h-display text-4xl sm:text-5xl">{product.name}</h1>
        <p className="mt-5 font-serif text-3xl text-plum">{formatPrice(product.price)}</p>
        <p className="mt-2 text-sm text-plum/55">{product.inStock ? 'Còn hàng' : 'Tạm hết hàng'}</p>
        <p className="mt-6 max-w-md leading-relaxed text-plum/75">{product.description}</p>
        <div className="mt-9 flex flex-wrap gap-4">
          <button className="btn-primary" disabled={!product.inStock} onClick={() => add(product.slug)}>
            {product.inStock ? 'Thêm vào giỏ' : 'Tạm hết hàng'}
          </button>
          {items[product.slug] > 0 && <Link to="/gio-hang" className="btn-gold">Xem giỏ ({items[product.slug]})</Link>}
          {back}
        </div>
      </div>
    </div>
  )
}
