import { useEffect, useRef, useState, type MouseEvent, type MutableRefObject } from 'react'
import BottleStage, { makeControl, type StageControl } from '../three/BottleStage'
import Logo from '../components/Logo'
import { useUI } from '../components/UI'
import { gsap } from '../lib/smooth'
import type { Side } from '../data'

interface Col {
  key: string
  side: Side
  to: string
  word: string
  eyebrow: string
  name: string
  meta: string
  model: 'bottle' | 'blister'
  flavor: string
  spin: number
  isNew?: boolean
}

const COLS: Col[] = [
  { key: 'w', side: 'white', to: '/botanical', word: 'LIGHT', eyebrow: 'The light side', name: 'Botanical Tablets', meta: '10 ct · 150mg', model: 'bottle', flavor: 'bluerazz', spin: 0.35 },
  { key: 'b', side: 'black', to: '/7oh', word: 'DARK', eyebrow: 'The dark side', name: '7-OH Tablets', meta: '10 ct · 200mg', model: 'bottle', flavor: 'original', spin: -0.35 },
  { key: 'x', side: 'black', to: '/7oh/blister', word: 'NEW', eyebrow: 'The dark side', name: '7-OH Blister', meta: '6 ct · 200mg', model: 'blister', flavor: 'bluerazz', spin: 0, isNew: true },
]

export default function Portal() {
  const { go } = useUI()
  const root = useRef<HTMLDivElement>(null)
  const c0 = useRef(makeControl())
  const c1 = useRef(makeControl())
  const c2 = useRef(makeControl())
  const ctrls = [c0, c1, c2]
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)

  useEffect(() => {
    document.documentElement.dataset.side = 'portal'
    const mq = window.matchMedia('(max-width: 760px)')
    const onMq = () => setMobile(mq.matches)
    mq.addEventListener('change', onMq)
    return () => mq.removeEventListener('change', onMq)
  }, [])

  // product placement: centered in each column on desktop, to the right of each row on phones
  const base = (i: number) => (mobile ? (COLS[i].model === 'blister' ? 0.74 : 0.8) : COLS[i].model === 'blister' ? 0.72 : 0.86)
  useEffect(() => {
    ctrls.forEach((c, i) => Object.assign(c.current, mobile ? { x: 0.2, y: 0, scale: base(i) } : { x: 0, y: 0.06, scale: base(i) }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobile])

  useEffect(() => {
    const el = root.current!
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
    tl.fromTo(el.querySelectorAll('.portal3__logo'), { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2 })
      .fromTo(el.querySelectorAll('.portal3__col'), { opacity: 0 }, { opacity: 1, stagger: 0.12, duration: 1.2 }, 0)
      .fromTo(el.querySelectorAll('.portal3__cta > *'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.04, duration: 1 }, 0.4)
  }, [])

  const hover = (c: MutableRefObject<StageControl>, i: number, on: boolean) => {
    if (mobile) return
    gsap.to(c.current, { scale: base(i) * (on ? 1.07 : 1), duration: 0.8, ease: 'expo.out' })
  }
  const enter = (col: Col) => (e: MouseEvent) => go(col.to, col.side, { x: e.clientX, y: e.clientY })

  return (
    <div ref={root} className="portal3">
      <header className="portal3__top">
        <Logo variant={mobile ? 'navy' : 'silver'} className="portal3__logo" />
        <span className="portal3__age">21+ only</span>
      </header>
      {COLS.map((col, i) => (
        <section
          key={col.key}
          className={`portal3__col portal3__col--${col.key}`}
          onClick={enter(col)}
          onPointerEnter={() => hover(ctrls[i], i, true)}
          onPointerLeave={() => hover(ctrls[i], i, false)}
          aria-label={`Enter: ${col.name}`}
        >
          <div className="portal3__word" aria-hidden>{col.word}</div>
          <BottleStage side={col.side} model={col.model} flavorId={col.flavor} control={ctrls[i]} fill={mobile ? 0.82 : 0.56} autoRotate={col.spin} />
          <div className="portal3__cta">
            <span className="eyebrow">{col.isNew && <em>New</em>}{col.eyebrow}</span>
            <strong>{col.name}</strong>
            <small>{col.meta}</small>
            <span className="portal3__go">Enter <i>→</i></span>
          </div>
        </section>
      ))}
    </div>
  )
}
