import { CardBack } from './CardArt'

// Ảnh sản phẩm. Chưa có ảnh (imageUrl rỗng) thì vẽ mặt sau lá bài thay thế.
export default function ProductImage({ product, className = '' }) {
  return (
    <div className={`relative aspect-[3/4] overflow-hidden rounded-2xl bg-gradient-to-br from-lilac to-mist ${className}`}>
      {product.imageUrl
        ? <img src={product.imageUrl} alt={product.name} loading="lazy" className="card-shadow absolute inset-0 m-auto max-h-[88%] max-w-[88%] rounded-lg" />
        : <CardBack className="card-shadow absolute inset-0 m-auto h-[88%] w-full" />}
    </div>
  )
}
