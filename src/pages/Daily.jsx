import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCard } from '../data/cards'
import { DAILY_MESSAGES } from '../data/content'
import { cardOfDay, todayKey } from '../services/api'
import { useApp } from '../context/AppContext'
import TarotCard from '../components/TarotCard'
import CardArt from '../components/CardArt'
import EmptyState from '../components/EmptyState'

const sum = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0)
const fmtLong = (d) => d.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const fmtShort = (key) => new Date(`${key}T00:00:00`).toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' })

export default function Daily() {
  const { daily, addDaily } = useApp()
  const key = todayKey()
  const drawn = daily.find((d) => d.date === key)
  const [flipped, setFlipped] = useState(!!drawn)
  const [drawing, setDrawing] = useState(false)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  const shown = drawn || (drawing ? cardOfDay(key) : null)
  const card = shown ? getCard(shown.cardId) : null

  const draw = () => {
    setDrawing(true)
    timer.current = setTimeout(() => {
      addDaily(cardOfDay(key))
      setFlipped(true)
      setDrawing(false)
    }, 1600)
  }

  const s = card ? sum(card.id) : 0
  const energy = DAILY_MESSAGES.energy[s % DAILY_MESSAGES.energy.length]
  const notice = DAILY_MESSAGES.notice[(s >> 1) % DAILY_MESSAGES.notice.length]
  const history = daily.slice(0, 12)

  return (
    <div className="container-x pb-20 pt-32 sm:pt-40">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="eyebrow mb-4">{fmtLong(new Date())}</p>
        <h1 className="h-display text-5xl sm:text-6xl">Tarot mỗi ngày</h1>
        <p className="mt-5 text-plum/70">Mỗi ngày một lá bài, như một lời nhắc dịu dàng để bạn quay về với chính mình.</p>
      </div>

      <div className="grid items-center gap-14 md:grid-cols-[320px_1fr]">
        <div className="mx-auto w-full max-w-[280px]">
          <div className={drawing ? 'shuffle-b' : ''}>
            <TarotCard card={card} reversed={shown?.reversed} flipped={flipped} glow={flipped} className="card-shadow"
              label={flipped ? card?.name : 'Lá bài úp của hôm nay'} />
          </div>
        </div>

        {!flipped ? (
          <div className="text-center md:text-left">
            <h2 className="h-display text-4xl">Lá bài của hôm nay đang chờ bạn</h2>
            <p className="mt-4 max-w-md text-plum/70">Hít một hơi thở chậm, nghĩ về ngày hôm nay của bạn, rồi nhấn rút bài.</p>
            <button className="btn-primary mt-8" onClick={draw} disabled={drawing}>{drawing ? 'Đang rút bài…' : 'Rút lá bài'}</button>
          </div>
        ) : (
          <div className="page-in">
            <p className="eyebrow">Your card of the day</p>
            <h2 className="h-display mt-2 text-4xl sm:text-5xl">{card.name}</h2>
            <p className="mt-1 font-serif text-2xl italic text-gold">{card.vi}{shown.reversed ? ' · ngược' : ''}</p>

            <div className="card-soft mt-7 p-6">
              <h3 className="text-2xl">Thông điệp</h3>
              <p className="mt-2 leading-[1.85] text-plum/80">{shown.reversed ? card.reversed : card.upright}</p>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="card-soft p-6"><h3 className="text-xl">Năng lượng hôm nay</h3><p className="mt-2 text-plum/75">{energy}</p></div>
              <div className="card-soft p-6"><h3 className="text-xl">Điều nên chú ý</h3><p className="mt-2 text-plum/75">{notice}</p></div>
            </div>
            <p className="mt-5 rounded-2xl bg-lilac/60 px-6 py-4 font-serif text-lg italic">“{card.advice}”</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={`/thu-vien/${card.id}`} className="btn-gold">Khám phá lá bài</Link>
              <Link to="/trai-bai" className="btn-ghost">Trải bài sâu hơn</Link>
            </div>
            <p className="mt-4 text-xs text-plum/45">Mỗi ngày bạn có một lá bài. Hãy quay lại vào ngày mai nhé.</p>
          </div>
        )}
      </div>

      <section className="mt-24">
        <h2 className="mb-8 text-center text-4xl">Lịch sử rút bài</h2>
        {history.length === 0 ? (
          <EmptyState title="Chưa có lá bài nào" text="Lá bài đầu tiên bạn rút sẽ được lưu ở đây." />
        ) : (
          <ul className="scrollbar-none flex gap-5 overflow-x-auto pb-4 md:grid md:grid-cols-4 lg:grid-cols-6">
            {history.map((h) => {
              const c = getCard(h.cardId)
              return (
                <li key={h.date} className="w-28 shrink-0 md:w-auto">
                  <Link to={`/thu-vien/${c.id}`} className="card-hover block rounded-2xl">
                    <CardArt card={c} reversed={h.reversed} className="card-shadow w-full" />
                    <p className="mt-2 text-center text-xs capitalize tracking-wide text-plum/55">{fmtShort(h.date)}</p>
                    <p className="text-center font-serif">{c.vi}</p>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
