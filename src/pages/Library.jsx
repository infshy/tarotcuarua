import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import { SUITS, THEMES, groupOf } from '../data/cards'
import useAsync from '../hooks/useAsync'
import CardArt from '../components/CardArt'
import Loader from '../components/Loader'
import EmptyState from '../components/EmptyState'

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase()

export default function Library() {
  const { data: cards, loading } = useAsync(() => api.getCards(), [])
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('all')
  const [theme, setTheme] = useState('all')

  const list = useMemo(() => {
    if (!cards) return []
    const nq = norm(q.trim())
    return cards.filter((c) =>
      (group === 'all' || groupOf(c) === group) &&
      (theme === 'all' || c.themes.includes(theme)) &&
      (!nq || norm(c.name).includes(nq) || norm(c.vi).includes(nq) || c.keywords.some((k) => norm(k).includes(nq))))
  }, [cards, q, group, theme])

  const counts = useMemo(() => {
    const m = { all: cards?.length || 0 }
    cards?.forEach((c) => { m[groupOf(c)] = (m[groupOf(c)] || 0) + 1 })
    return m
  }, [cards])

  const clear = () => { setQ(''); setGroup('all'); setTheme('all') }

  return (
    <div className="container-x pb-20 pt-32 sm:pt-40">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="eyebrow mb-4">Tarot Library</p>
        <h1 className="h-display text-5xl sm:text-6xl">Thư viện 78 lá bài</h1>
        <p className="mt-5 text-plum/70">Tìm hiểu từng lá bài qua biểu tượng, từ khóa và ý nghĩa.</p>
      </div>

      <div className="card-soft mb-10 space-y-5 p-5 sm:p-6">
        <div className="relative">
          <input className="input !pl-11" type="search" placeholder="Tìm theo tên hoặc từ khóa, ví dụ “Mặt Trăng”, “love”, “hy vọng”…"
            value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm kiếm lá bài" />
          <svg className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-plum/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lọc theo nhóm bài">
          <span className="mr-2 text-xs uppercase tracking-widest text-plum/45">Nhóm</span>
          <button className={`chip ${group === 'all' ? 'chip-on' : ''}`} onClick={() => setGroup('all')}>Tất cả · {counts.all}</button>
          {Object.entries(SUITS).map(([k, v]) => (
            <button key={k} className={`chip ${group === k ? 'chip-on' : ''}`} onClick={() => setGroup(k)}>{v.label} · {counts[k] || 0}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lọc theo chủ đề">
          <span className="mr-2 text-xs uppercase tracking-widest text-plum/45">Chủ đề</span>
          <button className={`chip ${theme === 'all' ? 'chip-on' : ''}`} onClick={() => setTheme('all')}>Tất cả</button>
          {THEMES.map((t) => (<button key={t} className={`chip ${theme === t ? 'chip-on' : ''}`} onClick={() => setTheme(t)}>{t}</button>))}
        </div>
      </div>

      {loading ? <Loader label="Đang mở thư viện…" /> : list.length === 0 ? (
        <EmptyState title="Không tìm thấy lá bài nào" text="Hãy thử từ khóa khác hoặc bỏ bớt bộ lọc."
          action={<button className="btn-ghost" onClick={clear}>Xóa bộ lọc</button>} />
      ) : (
        <>
          <p className="mb-6 text-sm text-plum/55" aria-live="polite">{list.length} lá bài</p>
          <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 sm:gap-7 lg:grid-cols-5">
            {list.map((c) => (
              <li key={c.id}>
                <Link to={`/thu-vien/${c.id}`} className="card-hover block rounded-2xl" aria-label={`${c.name} – ${c.vi}`}>
                  <CardArt card={c} className="card-shadow w-full" />
                  <p className="mt-3 text-center font-serif text-lg leading-tight">{c.vi}</p>
                  <p className="text-center text-xs text-plum/45">{c.keywords[0]}</p>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
