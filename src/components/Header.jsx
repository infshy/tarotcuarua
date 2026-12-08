import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import TurtleLogo from './TurtleLogo'
import { useApp } from '../context/AppContext'
import { useCart } from '../context/CartContext'

export const NAV = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/trai-bai', label: 'Trải bài Tarot' },
  { to: '/thu-vien', label: 'Thư viện bài' },
  { to: '/hang-ngay', label: 'Tarot mỗi ngày' },
  { to: '/cua-hang', label: 'Cửa hàng' },
  { to: '/nhat-ky', label: 'Nhật ký' },
  { to: '/kien-thuc', label: 'Kiến thức Tarot' },
]

export default function Header({ onLogin }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const { user, logout } = useApp()
  const { count } = useCart()
  const { pathname } = useLocation()

  useEffect(() => { setOpen(false); setMenu(false) }, [pathname])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // Quản trị không đặt hàng nên thay "Đơn của tôi" bằng lối vào trang quản trị
  const account = user?.admin ? { to: '/quan-tri', label: 'Trang quản trị' } : { to: '/don-hang', label: 'Đơn của tôi' }

  const link = ({ isActive }) =>
    `relative px-1 py-2 text-[13px] tracking-wide transition-colors duration-500 after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:origin-left after:bg-gold after:transition-transform after:duration-500 ${
      isActive ? 'text-plum after:scale-x-100' : 'text-plum/65 hover:text-plum after:scale-x-0 hover:after:scale-x-100'
    }`

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled || open ? 'glass shadow-soft' : 'bg-transparent'}`}>
      {/* 7 mục menu chỉ vừa một hàng từ 1280px (xl); nhỏ hơn thì dùng menu thu gọn */}
      <div className="container-x flex h-16 items-center justify-between whitespace-nowrap lg:h-[72px]">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Turtle Tarot – Trang chủ">
          <TurtleLogo />
          <span className="font-serif text-lg tracking-[0.14em] text-plum">TURTLE <span className="text-gold">TAROT</span></span>
        </Link>

        <nav className="hidden items-center gap-4 xl:flex" aria-label="Điều hướng chính">
          {NAV.map((n) => (<NavLink key={n.to} to={n.to} end={n.end} className={link}>{n.label}</NavLink>))}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/gio-hang" className="relative grid h-10 w-10 place-items-center rounded-full border border-plum/20 transition hover:border-gold"
            aria-label={`Giỏ hàng, ${count} sản phẩm`}>
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 8h12l1 12H5L6 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            {count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-plum px-1 text-[11px] text-ivory">{count}</span>}
          </Link>
          <div className="relative hidden xl:block">
            {user ? (
              <>
                {/* Chỉ hiện chữ cái đầu để header đủ chỗ; tên đầy đủ nằm trong menu */}
                <button onClick={() => setMenu((m) => !m)} className="grid h-10 w-10 place-items-center rounded-full bg-lavender text-sm transition hover:shadow-glow"
                  aria-expanded={menu} aria-label={`Tài khoản ${user.name}`} title={user.name}>
                  {user.name[0].toUpperCase()}
                </button>
                {menu && (
                  <div className="glass absolute right-0 mt-2 w-48 rounded-2xl p-2 shadow-soft">
                    <p className="truncate px-4 py-2 text-xs text-plum/50">{user.name}</p>
                    <Link to={account.to} className="block rounded-xl px-4 py-2 text-sm hover:bg-lilac/60">{account.label}</Link>
                    <Link to="/nhat-ky" className="block rounded-xl px-4 py-2 text-sm hover:bg-lilac/60">Nhật ký của tôi</Link>
                    <button onClick={() => { logout(); setMenu(false) }} className="block w-full rounded-xl px-4 py-2 text-left text-sm hover:bg-lilac/60">Đăng xuất</button>
                  </div>
                )}
              </>
            ) : (
              <button onClick={onLogin} className="btn-primary !px-5 !py-2">Đăng nhập</button>
            )}
          </div>
          <button className="grid h-10 w-10 place-items-center rounded-full border border-plum/20 xl:hidden" onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Đóng menu' : 'Mở menu'} aria-expanded={open}>
            <span className="relative block h-3.5 w-5">
              <span className={`absolute left-0 h-px w-5 bg-plum transition-all duration-300 ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 top-1.5 h-px w-5 bg-plum transition-opacity duration-300 ${open ? 'opacity-0' : ''}`} />
              <span className={`absolute left-0 h-px w-5 bg-plum transition-all duration-300 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav className="container-x flex flex-col gap-1 pb-6 pt-2 xl:hidden" aria-label="Menu di động">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `rounded-xl px-4 py-3 font-serif text-xl ${isActive ? 'bg-lilac/70' : 'hover:bg-lilac/40'}`}>{n.label}</NavLink>
          ))}
          {user ? (
            <>
              <Link to={account.to} className="rounded-xl px-4 py-3 font-serif text-xl hover:bg-lilac/40">{account.label}</Link>
              <button onClick={logout} className="btn-ghost mt-3">Đăng xuất ({user.name})</button>
            </>
          ) : (
            <button onClick={onLogin} className="btn-primary mt-3">Đăng nhập</button>
          )}
        </nav>
      )}
    </header>
  )
}
