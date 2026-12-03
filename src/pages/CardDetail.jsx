import { Link, useParams } from 'react-router-dom'
import { api } from '../services/api'
import { CARDS, SUITS, groupOf } from '../data/cards'
import useAsync from '../hooks/useAsync'
import CardArt from '../components/CardArt'
import Loader from '../components/Loader'
import EmptyState from '../components/EmptyState'
import Reveal from '../components/Reveal'

function Block({ title, children, accent }) {
  return (
    <section className={`rounded-3xl p-6 ${accent ? 'bg-lilac/60' : 'card-soft'}`}>
      <h3 className="text-2xl">{title}</h3>
      <p className="mt-2 leading-[1.85] text-plum/75">{children}</p>
    </section>
  )
}

export default function CardDetail() {
  const { id } = useParams()
  const { data: card, loading } = useAsync(() => api.getCard(id), [id])

  if (loading) return <Loader full label="Đang lật lá bài…" />
  if (!card) {
    return (
      <div className="container-x pt-40 pb-20">
        <EmptyState title="Không tìm thấy lá bài" text="Lá bài này có thể đã lạc giữa các vì sao."
          action={<Link to="/thu-vien" className="btn-primary">Về thư viện</Link>} />
      </div>
    )
  }

  const idx = CARDS.findIndex((c) => c.id === card.id)
  const prev = CARDS[(idx + CARDS.length - 1) % CARDS.length]
  const next = CARDS[(idx + 1) % CARDS.length]
  const related = CARDS.filter((c) => groupOf(c) === groupOf(card) && c.id !== card.id).slice(0, 5)

  return (
    <div className="container-x pb-20 pt-28 sm:pt-36">
      <nav className="mb-8 text-sm text-plum/55" aria-label="Breadcrumb">
        <Link to="/thu-vien" className="hover:text-plum">Thư viện</Link> <span className="mx-2">/</span>
        <span>{SUITS[groupOf(card)].label}</span> <span className="mx-2">/</span> <span className="text-plum">{card.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-[360px_1fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative mx-auto max-w-[320px]">
            <div className="absolute -inset-8 rounded-full bg-lavender/50 blur-3xl breathe" />
            <CardArt card={card} className="float card-shadow relative w-full" />
          </div>
        </div>

        <div>
          <p className="eyebrow">{SUITS[groupOf(card)].label} · {card.numeral}</p>
          <h1 className="h-display mt-3 text-5xl sm:text-6xl">{card.name}</h1>
          <p className="mt-2 font-serif text-3xl italic text-gold">{card.vi}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {card.keywords.map((k) => (<span key={k} className="chip">{k}</span>))}
            {card.themes.map((t) => (<span key={t} className="chip !border-gold/40 !bg-blush">{t}</span>))}
          </div>

          <Reveal className="mt-10 grid gap-5 sm:grid-cols-2">
            <Block title="Ý nghĩa xuôi">{card.upright}</Block>
            <Block title="Ý nghĩa ngược">{card.reversed}</Block>
            <Block title="Tình yêu">{card.love}</Block>
            <Block title="Sự nghiệp">{card.career}</Block>
          </Reveal>
          <Reveal className="mt-5"><Block title="Lời khuyên" accent>{card.advice}</Block></Reveal>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/trai-bai" className="btn-primary">Trải bài với câu hỏi của bạn</Link>
            <Link to="/thu-vien" className="btn-ghost">Quay lại thư viện</Link>
          </div>
        </div>
      </div>

      <div className="mt-16 flex justify-between gap-4 border-t border-gold/30 pt-8 text-sm">
        <Link to={`/thu-vien/${prev.id}`} className="text-plum/70 hover:text-plum">← {prev.vi}</Link>
        <Link to={`/thu-vien/${next.id}`} className="text-plum/70 hover:text-plum">{next.vi} →</Link>
      </div>

      <section className="mt-16">
        <h2 className="mb-6 text-3xl">Cùng nhóm {SUITS[groupOf(card)].label}</h2>
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {related.map((c) => (
            <li key={c.id}>
              <Link to={`/thu-vien/${c.id}`} className="card-hover block rounded-2xl">
                <CardArt card={c} className="card-shadow w-full" />
                <p className="mt-2 text-center font-serif">{c.vi}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
