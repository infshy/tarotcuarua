import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { authApi } from '../services/authApi'
import TurtleLogo from './TurtleLogo'

// Hộp đăng nhập chung cho khách và quản trị; đăng ký chỉ dành cho khách
export default function LoginModal({ onClose }) {
  const { setUser } = useApp()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login') // login | register
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [err, setErr] = useState('')
  const [sending, setSending] = useState(false)
  const registering = mode === 'register'
  const title = registering ? 'Đăng ký' : 'Đăng nhập'

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const switchMode = () => { setMode(registering ? 'login' : 'register'); setErr('') }

  const submit = async (e) => {
    e.preventDefault()
    const name = form.name.trim()
    const email = form.email.trim()
    if (registering && !name) return setErr('Hãy cho Turtle biết tên của bạn.')
    // Đăng nhập không ép định dạng email vì tài khoản quản trị là một tên đăng nhập
    if (registering && !/^\S+@\S+\.\S+$/.test(email)) return setErr('Email chưa đúng định dạng.')
    if (!email) return setErr('Bạn chưa nhập email.')
    if (registering && form.password.length < 6) return setErr('Mật khẩu cần ít nhất 6 ký tự.')
    if (!form.password) return setErr('Bạn chưa nhập mật khẩu.')
    setSending(true)
    setErr('')
    try {
      const account = await (registering ? authApi.register(name, email, form.password) : authApi.login(email, form.password))
      setUser(account)
      onClose()
      if (account?.admin) navigate('/quan-tri')
    } catch (error) {
      setErr(error.status === 401 ? 'Email hoặc mật khẩu chưa đúng.'
        : error.status === 409 ? error.detail
        : error.status === 400 ? 'Bạn kiểm tra lại thông tin nhé.'
        : 'Chưa kết nối được máy chủ. Bạn thử lại nhé.')
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-plum/40 p-5 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <form onSubmit={submit} noValidate onClick={(e) => e.stopPropagation()} className="page-in w-full max-w-sm rounded-3xl border border-gold/40 bg-ivory p-8 shadow-glow">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <TurtleLogo size={44} />
          <h2 className="text-3xl">{registering ? 'Tạo tài khoản' : 'Chào mừng trở lại'}</h2>
        </div>
        <div className="space-y-3">
          {registering && (
            <input className="input" name="name" aria-label="Tên của bạn" placeholder="Tên của bạn" autoComplete="name" maxLength={100}
              value={form.name} onChange={set} />
          )}
          <input className="input" name="email" aria-label="Email" placeholder="Email" type={registering ? 'email' : 'text'}
            inputMode="email" autoCapitalize="none" autoComplete={registering ? 'email' : 'username'} maxLength={200}
            value={form.email} onChange={set} autoFocus />
          <input className="input" name="password" aria-label="Mật khẩu" type="password" maxLength={72}
            placeholder={registering ? 'Mật khẩu (ít nhất 6 ký tự)' : 'Mật khẩu'}
            autoComplete={registering ? 'new-password' : 'current-password'} value={form.password} onChange={set} />
        </div>
        {err && <p className="mt-3 text-sm text-[#a2566b]" role="alert">{err}</p>}
        <button className="btn-primary mt-6 w-full" type="submit" disabled={sending}>{title}</button>
        <button type="button" className="mt-3 w-full text-sm text-gold hover:underline" onClick={switchMode}>
          {registering ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký'}
        </button>
        <button type="button" className="mt-2 w-full text-sm text-plum/55 hover:text-plum" onClick={onClose}>Để sau</button>
      </form>
    </div>
  )
}
