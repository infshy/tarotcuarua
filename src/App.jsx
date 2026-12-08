import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import Starfield from './components/Starfield'
import Loader from './components/Loader'
import LoginModal from './components/LoginModal'

const Home = lazy(() => import('./pages/Home'))
const Reading = lazy(() => import('./pages/Reading'))
const Library = lazy(() => import('./pages/Library'))
const CardDetail = lazy(() => import('./pages/CardDetail'))
const Daily = lazy(() => import('./pages/Daily'))
const Journal = lazy(() => import('./pages/Journal'))
const Knowledge = lazy(() => import('./pages/Knowledge'))
const Shop = lazy(() => import('./pages/Shop'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const Cart = lazy(() => import('./pages/Cart'))
const MyOrders = lazy(() => import('./pages/MyOrders'))
const AdminPage = lazy(() => import('./pages/admin/AdminPage'))

function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center pt-32 text-center">
      <div>
        <h1 className="h-display text-6xl">Lạc giữa các vì sao</h1>
        <p className="mt-4 text-plum/65">Trang bạn tìm không tồn tại.</p>
        <Link to="/" className="btn-primary mt-8">Về trang chủ</Link>
      </div>
    </div>
  )
}

export default function App() {
  const { pathname } = useLocation()
  const [login, setLogin] = useState(false)
  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])

  return (
    <>
      <Starfield />
      <Header onLogin={() => setLogin(true)} />
      <main id="top" key={pathname} className="page-in min-h-screen">
        <Suspense fallback={<Loader full />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/trai-bai" element={<Reading />} />
            <Route path="/thu-vien" element={<Library />} />
            <Route path="/thu-vien/:id" element={<CardDetail />} />
            <Route path="/hang-ngay" element={<Daily />} />
            <Route path="/nhat-ky" element={<Journal onLogin={() => setLogin(true)} />} />
            <Route path="/kien-thuc" element={<Knowledge />} />
            <Route path="/cua-hang" element={<Shop />} />
            <Route path="/cua-hang/:slug" element={<ProductDetail />} />
            <Route path="/gio-hang" element={<Cart onLogin={() => setLogin(true)} />} />
            <Route path="/don-hang" element={<MyOrders onLogin={() => setLogin(true)} />} />
            <Route path="/quan-tri" element={<AdminPage onLogin={() => setLogin(true)} />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      {login && <LoginModal onClose={() => setLogin(false)} />}
    </>
  )
}
