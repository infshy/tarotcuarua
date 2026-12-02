import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CARDS, getCard } from '../data/cards'
import { SPREADS } from '../data/content'
import { cardOfDay } from '../services/api'
import CardArt from '../components/CardArt'
import TurtleLogo from '../components/TurtleLogo'
import TarotCard from '../components/TarotCard'
import Reveal from '../components/Reveal'
import SectionTitle from '../components/SectionTitle'

const firstSentence = (t) => t.split('. ')[0].replace(/\.$/, '') + '.'

function Hero() {
  const heroCards = ['the-moon', 'the-star', 'the-high-priestess'].map(getCard)
  const layout = [
    { left: '0%', top: '22%', width: '34%', rot: -9 },
    { left: '31%', top: '0%', width: '38%', rot: 0 },
    { left: '66%', top: '26%', width: '34%', rot: 9 },
  ]
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-lilac via-ivory to-mist grad-anim pb-20 pt-28 sm:pt-36">
      <div className="shell-pattern pointer-events-none absolute inset-0" aria-hidden="true" />
      <TurtleLogo ring={false} size={140} className="float pointer-events-none absolute bottom-3 right-4 h-24 w-24 rotate-[-14deg] opacity-60 sm:right-[7%] sm:h-36 sm:w-36" />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
        <div className="text-center lg:text-left">
          <p className="eyebrow mb-6">Turtle Tarot</p>
          <h1 className="h-display text-5xl sm:text-6xl lg:text-7xl">
            The universe has <em className="text-gold">a message</em> for you.
          </h1>
          <p className="mx-auto mt-7 max-w-md text-lg leading-relaxed text-plum/70 lg:mx-0">
            Đôi khi, câu trả lời bạn tìm kiếm đã tồn tại bên trong chính bạn.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4 lg:justify-start">
            <Link to="/trai-bai" className="btn-primary">Khám phá thông điệp</Link>
            <Link to="/kien-thuc" className="btn-ghost">Tìm hiểu Tarot</Link>
          </div>
        </div>

        <div className="relative mx-auto h-[380px] w-full max-w-[460px] sm:h-[460px]" aria-hidden="true">
          <div className="absolute inset-8 rounded-full bg-lavender/50 blur-3xl breathe" />
          {heroCards.map((c, i) => (
            <div key={c.id} className="absolute" style={{ left: layout[i].left, top: layout[i].top, width: layout[i].width, zIndex: i === 1 ? 2 : 1 }}>
              <div className="float card-shadow" style={{ '--r': `${layout[i].rot}deg`, animationDelay: `${i * 1.2}s` }}>
                <CardArt card={c} className="w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function DailySection() {
  const today = cardOfDay()
  const card = getCard(today.cardId)
  const [flipped, setFlipped] = useState(false)
  return (
    <section className="section">
      <div className="container-x grid items-center gap-14 md:grid-cols-2">
        <Reveal className="mx-auto w-full max-w-[290px]">
          <div onMouseEnter={() => setFlipped(true)} onFocus={() => setFlipped(true)}>
            <TarotCard card={card} reversed={today.reversed} flipped={flipped} onClick={() => setFlipped((f) => !f)} glow className="card-shadow"
              label="Lật lá bài của ngày" />
          </div>
          <p className="mt-4 text-center text-xs tracking-widest text-plum/40">{flipped ? '' : 'CHẠM ĐỂ LẬT BÀI'}</p>
        </Reveal>
        <Reveal delay={150}>
          <p className="eyebrow mb-4">Daily Tarot</p>
          <h2 className="h-display text-4xl sm:text-5xl">Your card of the day</h2>
          <h3 className="mt-6 text-2xl italic text-gold">{card.name}{today.reversed ? ' · ngược' : ''}</h3>
          <p className="mt-4 max-w-md leading-relaxed text-plum/75">
            {firstSentence(today.reversed ? card.reversed : card.upright)} {card.advice}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {card.keywords.map((k) => (<span key={k} className="chip">{k}</span>))}
          </div>
          <Link to="/hang-ngay" className="btn-gold mt-9">Khám phá lá bài</Link>
        </Reveal>
      </div>
    </section>
  )
}

function ChooseReading() {
  return (
    <section className="section bg-gradient-to-b from-transparent via-lilac/40 to-transparent">
      <div className="container-x">
        <SectionTitle eyebrow="Choose your reading" title="Chọn cách bạn muốn lắng nghe" sub="Mỗi cách trải bài mở ra một góc nhìn khác nhau về câu chuyện của bạn." />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SPREADS.map((s, i) => (
            <Reveal key={s.id} delay={i * 100}>
              <Link to={`/trai-bai?spread=${s.id}`} className="card-soft card-hover group flex h-full flex-col items-center p-6 text-center">
                <div className="relative mb-6 h-44 w-full">
                  {Array.from({ length: s.count }).map((_, k) => {
                    const c = getCard(k === 0 ? s.card : CARDS[(i * 7 + k * 5 + 3) % 22].id)
                    const spread = s.count === 1 ? 0 : (k - 1) * 34
                    return (
                      <div key={k} className="absolute left-1/2 top-0 w-24 origin-bottom transition-transform duration-700 group-hover:-translate-y-2"
                        style={{ transform: `translateX(calc(-50% + ${spread}px)) rotate(${s.count === 1 ? 0 : (k - 1) * 9}deg)`, zIndex: k === 1 ? 2 : 1 }}>
                        <CardArt card={c} className="card-shadow w-full" />
                      </div>
                    )
                  })}
                </div>
                <h3 className="text-2xl">{s.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-plum/65">{s.desc}</p>
                <span className="mt-5 text-sm tracking-wide text-gold transition group-hover:tracking-widest">Khám phá →</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Explore() {
  const featured = ['the-fool', 'the-lovers', 'the-star', 'the-moon', 'the-sun', 'the-world'].map(getCard)
  return (
    <section className="section">
      <div className="container-x">
        <SectionTitle eyebrow="Explore the Tarot" title="78 lá bài, 78 câu chuyện" sub="22 lá Ẩn Chính kể về hành trình lớn của đời người, 56 lá Ẩn Phụ thì thầm về những ngày thường." />
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {featured.map((c, i) => (
            <Reveal key={c.id} delay={i * 80}>
              <Link to={`/thu-vien/${c.id}`} className="card-hover block rounded-2xl" aria-label={c.name}>
                <CardArt card={c} className="card-shadow w-full" />
                <p className="mt-3 text-center font-serif text-lg">{c.vi}</p>
              </Link>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-14 text-center">
          <Link to="/thu-vien" className="btn-ghost">Xem toàn bộ thư viện</Link>
        </Reveal>
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="section relative overflow-hidden">
      <div className="container-x grid items-center gap-14 md:grid-cols-[1fr_1.1fr]">
        <Reveal className="relative mx-auto aspect-square w-full max-w-sm">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-lavender/60 to-sage/50 blur-2xl breathe" />
          <TurtleLogo size={384} className="float relative h-full w-full" />
        </Reveal>
        <div>
          <Reveal>
            <p className="eyebrow mb-4">About Tarot</p>
            <h2 className="h-display text-4xl sm:text-5xl">Một tấm gương bằng giấy, dành cho người đi chậm</h2>
          </Reveal>
          <Reveal delay={100} className="mt-7 space-y-4 leading-[1.9] text-plum/75">
            <p>Ngày xưa, người ta chơi Tarot như một trò chơi bài. Rồi thời gian trôi, những hình vẽ trên đó trở thành ngôn ngữ của biểu tượng: kẻ lang thang, nữ tư tế, ngôi sao, tòa tháp.</p>
            <p>Mỗi lá bài không nói trước tương lai. Nó chỉ đặt trước mắt bạn một hình ảnh, và để trái tim bạn tự nhận ra điều mình đã biết từ lâu.</p>
            <p>Vì vậy, hãy đến đây như đến bên một người bạn tĩnh lặng: không cần vội, không cần tin tuyệt đối, chỉ cần thành thật với chính mình.</p>
          </Reveal>
          <Reveal delay={200}><Link to="/kien-thuc" className="btn-ghost mt-8">Đọc thêm về Tarot</Link></Reveal>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <DailySection />
      <ChooseReading />
      <Explore />
      <About />
    </>
  )
}
