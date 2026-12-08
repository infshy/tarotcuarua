import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../../services/adminApi'
import { formatPrice } from '../../data/shop'
import ProductImage from '../../components/ProductImage'

const EMPTY = { id: null, slug: '', name: '', description: '', price: '', stock: 0, imageUrl: '', sample: false, active: true }

// "Bộ Bài Đẹp" -> "bo-bai-dep"
const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120)

export default function ProductsPanel({ onExpired }) {
  const [products, setProducts] = useState(null)
  const [form, setForm] = useState(null) // null = đang xem danh sách
  const [original, setOriginal] = useState(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const fail = useCallback((err) => {
    if (err.status === 401 || err.status === 403) onExpired()
    else if (err.status === 413) setMessage('Ảnh quá lớn, tối đa 3MB.')
    else setMessage(err.detail || 'Không lưu được. Bạn kiểm tra lại thông tin.')
  }, [onExpired])

  const load = useCallback(() => adminApi.products().then(setProducts).catch(fail), [fail])
  useEffect(() => { load() }, [load])

  const open = (product) => {
    setMessage('')
    setOriginal(product)
    setForm(product ? { ...product, imageUrl: product.imageUrl || '' } : EMPTY)
  }
  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }))

  const upload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 3 * 1024 * 1024) return setMessage('Ảnh quá lớn, tối đa 3MB.')
    setBusy(true)
    setMessage('')
    await adminApi.uploadImage(file).then(({ url }) => set('imageUrl', url)).catch(fail)
    setBusy(false)
  }

  const save = async (e) => {
    e.preventDefault()
    const price = Number(form.price)
    const stock = Number(form.stock)
    if (!form.name.trim() || !form.description.trim() || !form.slug) return setMessage('Bạn điền đủ tên, đường dẫn và mô tả.')
    if (!Number.isInteger(price) || price < 1000) return setMessage('Giá phải là số nguyên từ 1.000đ.')
    if (!Number.isInteger(stock) || stock < 0) return setMessage('Tồn kho phải là số nguyên không âm.')
    setBusy(true)
    setMessage('')
    try {
      await adminApi.saveProduct(form.id, {
        ...form,
        slug: form.slug.replace(/-+$/, ''),
        price,
        // Không đổi tồn kho thì gửi null, tránh ghi đè số mà đơn hàng vừa trừ
        stock: original && stock === original.stock ? null : stock,
      })
      setForm(null)
      await load()
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
    }
  }

  if (!products) return <p className="text-center text-plum/55">{message || 'Đang tải sản phẩm…'}</p>

  if (form) {
    return (
      <form onSubmit={save} noValidate className="card-soft mx-auto max-w-2xl space-y-4 p-6">
        <h2 className="text-3xl">{form.id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
        <label className="block text-sm">Tên sản phẩm
          <input className="input mt-1" name="name" maxLength={200} value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: f.id ? f.slug : slugify(e.target.value) }))} />
        </label>
        <label className="block text-sm">Đường dẫn {form.id && '(không đổi được)'}
          <input className="input mt-1 disabled:opacity-60" name="slug" maxLength={120} value={form.slug} disabled={!!form.id}
            onChange={(e) => set('slug', slugify(e.target.value) + (e.target.value.endsWith('-') ? '-' : ''))} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">Giá (đồng)
            <input className="input mt-1" name="price" type="number" min="1000" step="1000" value={form.price} onChange={(e) => set('price', e.target.value)} />
          </label>
          <label className="block text-sm">Tồn kho
            <input className="input mt-1" name="stock" type="number" min="0" value={form.stock} onChange={(e) => set('stock', e.target.value)} />
          </label>
        </div>
        <label className="block text-sm">Mô tả
          <textarea className="input mt-1" name="description" rows={4} maxLength={2000} value={form.description} onChange={(e) => set('description', e.target.value)} />
        </label>
        <div className="flex items-start gap-4">
          <ProductImage product={{ imageUrl: form.imageUrl, name: form.name }} className="w-24 shrink-0" />
          <div className="space-y-2 text-sm">
            <label className="block">Ảnh (JPG, PNG, WEBP, tối đa 3MB)
              <input className="mt-1 block text-sm" name="image" type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} />
            </label>
            {form.imageUrl && <button type="button" className="text-plum/55 underline" onClick={() => set('imageUrl', '')}>Bỏ ảnh</button>}
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} /> Đang bán (bỏ chọn để ẩn khỏi cửa hàng)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.sample} onChange={(e) => set('sample', e.target.checked)} /> Gắn nhãn “Hàng mẫu”
        </label>
        {message && <p className="text-sm text-[#a2566b]" role="alert">{message}</p>}
        <div className="flex gap-3">
          <button className="btn-primary" type="submit" disabled={busy}>Lưu</button>
          <button className="btn-ghost" type="button" onClick={() => { setForm(null); setMessage('') }}>Quay lại</button>
        </div>
      </form>
    )
  }

  return (
    <section>
      <button className="btn-primary mb-5" onClick={() => open(null)}>Thêm sản phẩm</button>
      {message && <p className="mb-4 text-sm text-[#a2566b]" role="alert">{message}</p>}
      <ul className="space-y-3">
        {products.map((p) => (
          <li key={p.id} className={`card-soft flex items-center gap-4 p-4 ${p.active ? '' : 'opacity-60'}`}>
            <ProductImage product={p} className="w-16 shrink-0" />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl leading-tight">{p.name}</h2>
              <p className="text-sm text-plum/65">
                {formatPrice(p.price)} · còn {p.stock}{p.sample ? ' · hàng mẫu' : ''}{p.active ? '' : ' · đang ẩn'}
              </p>
            </div>
            <button className="chip shrink-0" onClick={() => open(p)}>Sửa</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
