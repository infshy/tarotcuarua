import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SPREADS } from '../data/content'
import { getCard } from '../data/cards'
import { drawDeck } from '../services/api'
import { useApp } from '../context/AppContext'
import TarotCard from '../components/TarotCard'
import CardArt from '../components/CardArt'
import { CardBack } from '../components/CardArt'

const STEPS = ['Chọn trải bài', 'Tĩnh tâm', 'Rút bài', 'Luận giải']
const FAN = 21

function Stepper({ step }) {
  return (
    <ol className="mx-auto mb-12 flex max-w-xl items-center justify-between" aria-label="Các bước">
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-2">
            <span className={`grid h-8 w-8 place-items-center rounded-full border text-xs transition-all duration-700 ${
              i < step ? 'border-gold bg-gold text-ivory' : i === step ? 'border-plum bg-plum text-ivory shadow-glow' : 'border-lavender text-plum/40'}`}>
              {i < step ? '✓' : i + 1}
            </span>
            <span className={`hidden text-[11px] tracking-wide sm:block ${i === step ? 'text-plum' : 'text-plum/40'}`}>{s}</span>
          </div>
          {i < STEPS.length - 1 && <span className={`mx-2 h-px flex-1 transition-colors duration-700 ${i < step ? 'bg-gold' : 'bg-lavender/60'}`} />}
        </li>
      ))}
    </ol>
  )
}

function ChooseStep({ onPick }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {SPREADS.map((s) => (
        <button key={s.id} onClick={() => onPick(s)} className="card-soft card-hover group flex items-center gap-5 p-5 text-left">
          <div className="w-20 shrink-0"><CardArt card={getCard(s.card)} className="card-shadow w-full" /></div>
          <div>
            <p className="eyebrow mb-1">{s.count} lá bài</p>
            <h3 className="text-2xl">{s.title}</h3>
            <p className="mt-1 text-sm text-plum/65">{s.desc}</p>
            <span className="mt-3 inline-block text-sm text-gold">Chọn trải bài này →</span>
          </div>
        </button>
      ))}
    </div>
  )
}

function FocusStep({ spread, question, setQuestion, onNext, onBack }) {
  const [breath, setBreath] = useState(false)
  return (
    <div className="mx-auto max-w-xl text-center">
      <p className="eyebrow mb-3">{spread.title}</p>
      <h2 className="h-display text-4xl sm:text-5xl">Hãy hít thở thật sâu</h2>
      <p className="mt-4 font-serif text-xl italic text-plum/70">Hãy hít thở thật sâu và tập trung vào câu hỏi của bạn.</p>

      <button onClick={() => setBreath((b) => !b)} aria-pressed={breath} aria-label="Bật nhịp thở dẫn"
        className="group relative mx-auto my-10 grid h-36 w-36 place-items-center">
        <span className={`absolute inset-0 rounded-full bg-lavender/60 blur-xl ${breath ? '' : 'opacity-40'}`}
          style={breath ? { animation: 'breathe 8s ease-in-out infinite' } : undefined} />
        <span className="relative grid h-24 w-24 place-items-center rounded-full border border-gold/60 bg-white/70 text-xs tracking-widest text-plum/70 transition-transform duration-[4000ms] ease-in-out"
          style={{ transform: breath ? 'scale(1.35)' : 'scale(1)' }}>
          {breath ? 'THỞ' : 'CHẠM'}
        </span>
      </button>

      <label htmlFor="q" className="mb-2 block text-left text-sm text-plum/65">Câu hỏi của bạn <span className="text-plum/40">(không bắt buộc)</span></label>
      <textarea id="q" rows={3} maxLength={200} className="input resize-none" value={question} onChange={(e) => setQuestion(e.target.value)}
        placeholder="Ví dụ: Mình cần hiểu điều gì về giai đoạn sắp tới?" />
      <p className="mt-1 text-right text-xs text-plum/40">{question.length}/200</p>

      <div className="mt-8 flex justify-center gap-3">
        <button className="btn-ghost" onClick={onBack}>Quay lại</button>
        <button className="btn-primary" onClick={onNext}>Đến bàn bài</button>
      </div>
    </div>
  )
}

function TableStep({ spread, onDone }) {
  const [phase, setPhase] = useState('idle') // idle | shuffling | picking | picked
  const [deck, setDeck] = useState([])
  const [picked, setPicked] = useState([]) // [{ idx, cardId, reversed }]
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  const shuffle = () => {
    setPicked([])
    setPhase('shuffling')
    timer.current = setTimeout(() => { setDeck(drawDeck()); setPhase('picking') }, 2200)
  }
  const pick = (idx) => {
    if (picked.length >= spread.count || picked.some((p) => p.idx === idx)) return
    const d = deck[picked.length]
    const next = [...picked, { idx, ...d }]
    setPicked(next)
    if (next.length === spread.count) setPhase('picked')
  }

  return (
    <div className="text-center">
      <h2 className="h-display text-4xl sm:text-5xl">
        {phase === 'idle' && 'Bộ bài đang chờ bạn'}
        {phase === 'shuffling' && 'Đang xáo bài…'}
        {phase === 'picking' && `Chọn ${spread.count} lá bài`}
        {phase === 'picked' && 'Các lá bài đã sẵn sàng'}
      </h2>
      <p className="mt-3 text-plum/65" aria-live="polite">
        {phase === 'idle' && 'Giữ câu hỏi trong tâm trí, rồi nhấn Xáo bài.'}
        {phase === 'shuffling' && 'Hãy tiếp tục nghĩ về câu hỏi của bạn.'}
        {phase === 'picking' && `Chạm vào những lá bài mà bạn cảm thấy bị thu hút. Đã chọn ${picked.length}/${spread.count}.`}
        {phase === 'picked' && 'Hít một hơi thật nhẹ, rồi lật bài.'}
      </p>

      {/* Bàn bài */}
      <div className="mx-auto mt-10 flex min-h-[260px] items-center justify-center rounded-[2rem] border border-gold/30 bg-gradient-to-b from-lilac/70 to-blush/60 p-6 shadow-soft sm:min-h-[300px]">
        {(phase === 'idle' || phase === 'shuffling') && (
          <div className="relative h-52 w-32 sm:h-60 sm:w-36" aria-hidden="true">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className={`absolute inset-0 card-shadow ${phase === 'shuffling' ? (i % 2 ? 'shuffle-a' : 'shuffle-b') : ''}`}
                style={{ transform: phase === 'idle' ? `translate(${i * 1.5}px, ${-i * 1.5}px)` : undefined, animationDelay: `${i * 0.07}s` }}>
                <CardBack className="h-full w-full" />
              </div>
            ))}
          </div>
        )}
        {(phase === 'picking' || phase === 'picked') && (
          <div className="flex flex-wrap justify-center gap-4">
            {Array.from({ length: spread.count }).map((_, i) => (
              <div key={i} className="w-20 sm:w-24">
                {picked[i] ? <div className="page-in"><CardBack className="card-shadow w-full" /></div> : (
                  <div className="aspect-[3/5] rounded-2xl border border-dashed border-gold/60 bg-white/30 p-2 text-center text-[11px] text-plum/50">
                    <div className="grid h-full place-items-center">{spread.positions[i].name}</div>
                  </div>
                )}
                {picked[i] && <p className="mt-2 text-[11px] tracking-wide text-plum/55">{spread.positions[i].name}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quạt bài */}
      {phase === 'picking' && (
        <div className="scrollbar-none mt-8 overflow-x-auto pb-4">
          <div className="mx-auto flex w-max px-8">
            {Array.from({ length: FAN }).map((_, i) => {
              const used = picked.some((p) => p.idx === i)
              return (
                <button key={i} onClick={() => pick(i)} disabled={used} aria-label={`Lá bài úp thứ ${i + 1}`}
                  className={`-ml-10 w-20 shrink-0 rounded-2xl transition-all duration-500 first:ml-0 sm:-ml-9 sm:w-24 ${
                    used ? 'pointer-events-none translate-y-6 opacity-0' : 'hover:z-10 hover:-translate-y-5 hover:shadow-glow'}`}
                  style={{ transform: used ? undefined : `rotate(${(i - FAN / 2) * 1.6}deg)`, transformOrigin: 'bottom center' }}>
                  <CardBack className="card-shadow w-full" />
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {phase === 'idle' && <button className="btn-primary" onClick={shuffle}>Xáo bài</button>}
        {phase === 'shuffling' && <button className="btn-primary" disabled>Đang xáo…</button>}
        {phase === 'picking' && <button className="btn-ghost" onClick={shuffle}>Xáo lại</button>}
        {phase === 'picked' && (
          <>
            <button className="btn-ghost" onClick={shuffle}>Xáo lại</button>
            <button className="btn-primary" onClick={() => onDone(picked.map((p, i) => ({ cardId: p.cardId, reversed: p.reversed, position: spread.positions[i].name })))}>Lật bài</button>
          </>
        )}
      </div>
    </div>
  )
}

function interpret(spread, item, i) {
  const card = getCard(item.cardId)
  const pos = spread.positions[i]
  const base = item.reversed ? card.reversed : card.upright
  const extra = spread.id === 'love' ? card.love : spread.id === 'career' ? card.career : null
  return { card, pos, base, extra }
}

function ResultStep({ spread, question, cards, onAgain }) {
  const { addEntry, user } = useApp()
  const [flipped, setFlipped] = useState(cards.map(() => false))
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const ts = cards.map((_, i) => setTimeout(() => setFlipped((f) => f.map((v, k) => (k === i ? true : v))), 500 + i * 900))
    return () => ts.forEach(clearTimeout)
  }, [cards])

  const allShown = flipped.every(Boolean)
  const save = () => { addEntry({ spreadId: spread.id, question: question.trim(), cards, note: note.trim() }); setSaved(true) }

  return (
    <div>
      <div className="text-center">
        <p className="eyebrow mb-3">{spread.title}</p>
        <h2 className="h-display text-4xl sm:text-5xl">Thông điệp dành cho bạn</h2>
        {question.trim() && <p className="mx-auto mt-4 max-w-xl font-serif text-xl italic text-plum/70">“{question.trim()}”</p>}
      </div>

      <div className={`mt-12 grid gap-8 ${cards.length === 1 ? 'mx-auto max-w-[240px]' : 'mx-auto max-w-3xl grid-cols-3'}`}>
        {cards.map((it, i) => (
          <div key={i} className="text-center">
            <p className="eyebrow mb-3">{spread.positions[i].name}</p>
            <TarotCard card={getCard(it.cardId)} reversed={it.reversed} flipped={flipped[i]} className="card-shadow" glow={flipped[i]} />
          </div>
        ))}
      </div>

      {allShown && (
        <div className="mx-auto mt-16 max-w-3xl space-y-6">
          {cards.map((it, i) => {
            const { card, pos, base, extra } = interpret(spread, it, i)
            return (
              <article key={i} className="card-soft page-in p-6 sm:p-8" style={{ animationDelay: `${i * 150}ms` }}>
                <header className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="eyebrow">{pos.name}</p>
                    <h3 className="mt-1 text-3xl">{card.name} <span className="text-lg italic text-plum/55">· {card.vi}</span></h3>
                  </div>
                  <span className={`chip ${it.reversed ? 'chip-on' : ''}`}>{it.reversed ? 'Ngược' : 'Xuôi'}</span>
                </header>
                <div className="mt-5 space-y-4 text-[15px] leading-[1.85] text-plum/80">
                  <p><strong className="font-medium text-plum">Ý nghĩa theo vị trí. </strong>{pos.note} {base}</p>
                  {extra && <p><strong className="font-medium text-plum">{spread.id === 'love' ? 'Về tình cảm. ' : 'Về sự nghiệp. '}</strong>{extra}</p>}
                  <p className="rounded-2xl bg-lilac/60 px-5 py-4 font-serif text-lg italic text-plum"><span className="not-italic text-gold">Lời khuyên · </span>{card.advice}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">{card.keywords.map((k) => (<span key={k} className="chip">{k}</span>))}
                  <Link to={`/thu-vien/${card.id}`} className="ml-auto self-center text-sm text-gold hover:underline">Xem chi tiết lá bài →</Link></div>
              </article>
            )
          })}

          <div className="card-soft p-6 sm:p-8">
            <h3 className="text-2xl">Ghi lại cảm nhận của bạn</h3>
            <textarea rows={3} className="input mt-4 resize-none" value={note} onChange={(e) => setNote(e.target.value)} disabled={saved}
              placeholder="Bạn thấy điều gì khi nhìn những lá bài này?" />
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button className="btn-primary" onClick={save} disabled={saved}>{saved ? 'Đã lưu vào nhật ký ✓' : 'Lưu vào nhật ký'}</button>
              {saved && <Link to="/nhat-ky" className="text-sm text-gold hover:underline">Mở nhật ký →</Link>}
              <button className="btn-ghost ml-auto" onClick={onAgain}>Trải bài mới</button>
            </div>
            {!user && <p className="mt-3 text-xs text-plum/45">Bạn có thể đăng nhập để đồng bộ nhật ký khi có tài khoản thật.</p>}
          </div>
        </div>
      )}
    </div>
  )
}

export default function Reading() {
  const [params] = useSearchParams()
  const initial = SPREADS.find((s) => s.id === params.get('spread')) || null
  const [spread, setSpread] = useState(initial)
  const [step, setStep] = useState(initial ? 1 : 0)
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState(null)

  const reset = () => { setSpread(null); setStep(0); setQuestion(''); setResult(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <div className="container-x pb-20 pt-32 sm:pt-40">
      <Stepper step={step} />
      <div key={step} className="page-in">
        {step === 0 && <ChooseStep onPick={(s) => { setSpread(s); setStep(1) }} />}
        {step === 1 && spread && <FocusStep spread={spread} question={question} setQuestion={setQuestion} onNext={() => setStep(2)} onBack={() => setStep(0)} />}
        {step === 2 && spread && <TableStep spread={spread} onDone={(c) => { setResult(c); setStep(3) }} />}
        {step === 3 && spread && result && <ResultStep spread={spread} question={question} cards={result} onAgain={reset} />}
      </div>
    </div>
  )
}
