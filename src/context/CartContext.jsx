import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'

// Giỏ hàng. Chỉ lưu { slug: số lượng } trên trình duyệt; tên và giá luôn hỏi lại server,
// nên khách sửa localStorage cũng không đổi được giá.
const Ctx = createContext(null)
export const useCart = () => useContext(Ctx)

export const MAX_PER_PRODUCT = 10 // khớp với giới hạn ở backend

export function CartProvider({ children }) {
  const [items, setItems] = useLocalStorage('tt.cart', {})

  const setQuantity = useCallback((slug, quantity) => {
    setItems((cart) => ({ ...cart, [slug]: Math.min(MAX_PER_PRODUCT, Math.max(1, quantity)) }))
  }, [setItems])

  const add = useCallback((slug) => {
    setItems((cart) => ({ ...cart, [slug]: Math.min(MAX_PER_PRODUCT, (cart[slug] || 0) + 1) }))
  }, [setItems])

  const remove = useCallback((slug) => {
    setItems((cart) => {
      const next = { ...cart }
      delete next[slug]
      return next
    })
  }, [setItems])

  const clear = useCallback(() => setItems({}), [setItems])

  const value = useMemo(
    () => ({ items, add, setQuantity, remove, clear, count: Object.values(items).reduce((sum, q) => sum + q, 0) }),
    [items, add, setQuantity, remove, clear],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
