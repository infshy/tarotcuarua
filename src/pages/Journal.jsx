import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCard } from '../data/cards'
import { SPREADS } from '../data/content'
import { useApp } from '../context/AppContext'
import CardArt from '../components/CardArt'
import EmptyState from '../components/EmptyState'

const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase()
const fmt = (iso) => new Date(iso).toLocaleString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

function Entry({ e }) {
  const { updateNote, removeEntry } = useApp()
  const spread = SPREADS.find((s) => s.id === e.spreadId)
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState(e.note)
  const [confirm, setConfirm] = useState(false)

  return (
    <article className="relative rounded-3xl border border-gold/30 bg-gradient-to-br from-white/80 to-blush/60 p-6 shadow-soft sm:p-8">
      <span className="absolute -left-2 top-8 hidden h-3 w-3 rounded-full bg-gold sm:block" aria-hidden="true" />
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="eyebrow capitalize">{fmt(e.createdAt)}</p>
          <h3 className="mt-2 text-2xl">{spread?.title || 'Trải bài'}</h3>
        </div>
        <button className="text-xs text-plum/45 transition hover:text-[#a2566b]" onClick={() => (confirm ? removeEntry(e.id) : setConfirm(true))}
          onBlur={() => setConfirm(false)}>
          {confirm ? 'Nhấn lần nữa để xóa' : 'Xóa'}
        </button>
      </header>

      <p className="mt-4 font-serif text-xl italic text-plum/75">{e.question ? `“${e.question}”` : 'Không đặt câu hỏi cụ thể'}</p>

      <ul className="mt-5 flex flex-wrap gap-4">
        {e.cards.map((c, i) => {
          const card = getCard(c.cardId)
          return (
            <li key={i} className="w-20">
              <Link to={`/thu-vien/${card.id}`} className="card-hover block rounded-xl" title={card.name}>
                <CardArt card={card} reversed={c.reversed} className="card-shadow w-full" />
              </Link>
              <p className="mt-1.5 text-center text-[11px] leading-tight text-plum/55">{c.position}<br />{c.reversed && '(ngược)'}</p>
            </li>
          )
        })}
      </ul>

      <div className="mt-6 border-t border-gold/25 pt-5">
        {editing ? (
          <>
            <textarea rows={3} className="input resize-none" value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="Viết cảm nhận của bạn…" autoFocus />
            <div className="mt-3 flex gap-2">
              <button className="btn-primary !px-5 !py-2" onClick={() => { updateNote(e.id, note.trim()); setEditing(false) }}>Lưu ghi chú</button>
              <button className="btn-ghost !px-5 !py-2" onClick={() => { setNote(e.note); setEditing(false) }}>Hủy</button>
            </div>
          </>
        ) : (
          <div className="flex items-start justify-between gap-4">
            <p className={`text-[15px] leading-relaxed ${e.note ? 'text-plum/80' : 'italic text-plum/40'}`}>{e.note || 'Chưa có ghi chú cá nhân.'}</p>
            <button className="shrink-0 text-sm text-gold hover:underline" onClick={() => setEditing(true)}>{e.note ? 'Sửa' : 'Thêm ghi chú'}</button>
          </div>
        )}
      </div>
    </article>
  )
}

export default function Journal({ onLogin }) {
  const { journal, user } = useApp()
  const [q, setQ] = useState('')
  const [spread, setSpread] = useState('all')
  const [sort, setSort] = useState('new')

  const list = useMemo(() => {
    const nq = norm(q.trim())
    const out = journal.filter((e) =>
      (spread === 'all' || e.spreadId === spread) &&
      (!nq || norm(e.question).includes(nq) || norm(e.note).includes(nq) || e.cards.some((c) => norm(getCard(c.cardId).name).includes(nq) || norm(getCard(c.cardId).vi).includes(nq))))
    return out.sort((a, b) => (sort === 'new' ? 1 : -1) * (new Date(b.createdAt) - new Date(a.createdAt)))
  }, [journal, q, spread, sort])

  return (
    <div className="container-x pb-20 pt-32 sm:pt-40">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="eyebrow mb-4">Tarot Journal</p>
        <h1 className="h-display text-5xl sm:text-6xl">Nhật ký Tarot</h1>
        <p className="mt-5 text-plum/70">Nơi lưu giữ những câu hỏi, những lá bài và cảm nhận của riêng bạn.</p>
        {!user && <button onClick={onLogin} className="mt-4 text-sm text-gold hover:underline">Đăng nhập để cá nhân hóa nhật ký →</button>}
      </div>

      <div className="mx-auto max-w-3xl">
        <div className="card-soft mb-10 space-y-4 p-5">
          <input className="input" type="search" placeholder="Tìm theo câu hỏi, lá bài, ghi chú…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm trong nhật ký" />
          <div className="flex flex-wrap items-center gap-2">
            <button className={`chip ${spread === 'all' ? 'chip-on' : ''}`} onClick={() => setSpread('all')}>Tất cả</button>
            {SPREADS.map((s) => (<button key={s.id} className={`chip ${spread === s.id ? 'chip-on' : ''}`} onClick={() => setSpread(s.id)}>{s.title}</button>))}
            <select className="chip ml-auto bg-white/70" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sắp xếp">
              <option value="new">Mới nhất</option><option value="old">Cũ nhất</option>
            </select>
          </div>
        </div>

        {list.length === 0 ? (
          journal.length === 0 ? (
            <EmptyState title="Cuốn nhật ký còn trống" text="Sau mỗi lần trải bài, hãy lưu lại để nhìn lại hành trình của mình."
              action={<Link to="/trai-bai" className="btn-primary">Trải bài đầu tiên</Link>} />
          ) : (
            <EmptyState title="Không có kết quả phù hợp" text="Thử từ khóa hoặc bộ lọc khác nhé."
              action={<button className="btn-ghost" onClick={() => { setQ(''); setSpread('all') }}>Xóa bộ lọc</button>} />
          )
        ) : (
          <div className="space-y-7 border-gold/40 sm:border-l sm:pl-8">
            {list.map((e) => (<Entry key={e.id} e={e} />))}
          </div>
        )}
      </div>
    </div>
  )
}
