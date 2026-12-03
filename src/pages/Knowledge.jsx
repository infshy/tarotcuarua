import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import useAsync from '../hooks/useAsync'
import Loader from '../components/Loader'
import Reveal from '../components/Reveal'

export default function Knowledge() {
  const { data, loading } = useAsync(() => api.getArticles(), [])
  const [open, setOpen] = useState(null)
  const [tag, setTag] = useState('Tất cả')
  const tags = ['Tất cả', ...new Set((data || []).map((a) => a.tag))]
  const list = (data || []).filter((a) => tag === 'Tất cả' || a.tag === tag)

  return (
    <div className="container-x pb-20 pt-32 sm:pt-40">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="eyebrow mb-4">Learn the Tarot</p>
        <h1 className="h-display text-5xl sm:text-6xl">Kiến thức Tarot</h1>
        <p className="mt-5 text-plum/70">Những điều nhỏ giúp bạn bước vào thế giới Tarot nhẹ nhàng và tự tin hơn.</p>
      </div>

      {loading ? <Loader label="Đang mở những trang sách…" /> : (
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            {tags.map((t) => (<button key={t} className={`chip ${tag === t ? 'chip-on' : ''}`} onClick={() => { setTag(t); setOpen(null) }}>{t}</button>))}
          </div>
          <div className="space-y-4">
            {list.map((a, i) => {
              const isOpen = open === a.id
              return (
                <Reveal key={a.id} delay={i * 60}>
                  <article className="card-soft overflow-hidden">
                    <button className="flex w-full items-start justify-between gap-4 p-6 text-left" onClick={() => setOpen(isOpen ? null : a.id)} aria-expanded={isOpen}>
                      <div>
                        <p className="eyebrow mb-2">{a.tag} · {a.read}</p>
                        <h2 className="text-2xl sm:text-3xl">{a.title}</h2>
                        <p className="mt-2 text-sm text-plum/65">{a.excerpt}</p>
                      </div>
                      <span className={`mt-2 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gold/50 text-gold transition-transform duration-500 ${isOpen ? 'rotate-45' : ''}`}>+</span>
                    </button>
                    <div className="grid transition-all duration-700 ease-out" style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}>
                      <div className="overflow-hidden">
                        <div className="space-y-3 border-t border-gold/25 px-6 pb-7 pt-5 leading-[1.9] text-plum/80">
                          {a.body.map((p, k) => (<p key={k}>{p}</p>))}
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
          <div className="mt-14 text-center">
            <Link to="/trai-bai" className="btn-primary">Bắt đầu trải bài</Link>
          </div>
        </div>
      )}
    </div>
  )
}
