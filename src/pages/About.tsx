import { Fragment, useLayoutEffect, useRef, type MouseEvent } from 'react'
import { photoUrl, products, type Side } from '../data'
import { useReveals, useTilt } from '../lib/hooks'
import { gsap } from '../lib/smooth'
import { useUI } from '../components/UI'

export default function About({ side }: { side: Side }) {
  const root = useRef<HTMLDivElement>(null)
  const { go } = useUI()
  useReveals(root, [side])
  useTilt(root)
  const p = products[side]

  useLayoutEffect(() => {
    const el = root.current!
    const ctx = gsap.context(() => {
      gsap.fromTo(el.querySelectorAll('.about__hero .wi'), { yPercent: 120 }, { yPercent: 0, stagger: 0.06, duration: 1.3, ease: 'expo.out', delay: 0.3 })
    }, el)
    return () => ctx.revert()
  }, [side])

  const nav = (to: string, s: Side) => (e: MouseEvent) => { e.preventDefault(); go(to, s, { x: e.clientX, y: e.clientY }) }
  const title = ['Light', 'as', 'a', 'breeze.']

  return (
    <div ref={root} className="about">
      <section className="about__hero">
        <p className="eyebrow">About us</p>
        <h1 className="display">
          {title.map((w, i) => <Fragment key={i}><span className="w"><span className={`wi ${i === 3 ? 'accent-word' : ''}`}>{w}</span></span>{' '}</Fragment>)}
        </h1>
        <p className="lead about__lead" data-reveal>
          Breeze makes botanical tablets with a lighter touch: soft colors, bright fruit flavors and a bottle you actually want to keep on the shelf. One product, done with care.
        </p>
      </section>

      <section className="statement">
        <p className="statement__txt" data-fill>
          We started with a simple idea: a product people actually want to hold. So we designed every bottle like a collectible — watercolor labels, clean white, flavor names written by hand — and we test every flavor before it leaves.
        </p>
      </section>

      <section className="about__feature">
        <a href={p.base + '/product'} onClick={nav(p.base + '/product', side)} className="about__card" data-reveal>
          <img src={photoUrl('white', 'bluerazz')} alt="Breeze Botanical Tablets Blue Razz" loading="lazy" />
          <div>
            <span className="eyebrow">The product</span>
            <h3>{p.name}</h3>
            <p>Five fruit-forward flavors in soft watercolor whites. {p.count} count · {p.perTablet}mg per tablet · {p.total}mg total.</p>
            <ul className="about__flavors">
              {p.flavors.map((f) => <li key={f.id} style={{ ['--c' as string]: f.color }}>{f.name}</li>)}
            </ul>
            <span className="btn btn--solid">View in 3D</span>
          </div>
        </a>
      </section>

      <section className="values">
        <p className="eyebrow" data-reveal>What we stand for</p>
        <div className="values__grid">
          {[
            { n: '01', t: 'Flavor first', d: 'From Blue Razz to Cherry — every flavor is developed to taste like its name.' },
            { n: '02', t: 'Batch tested', d: 'Third-party certificates of analysis for every flavor, linked from the QR code on the label.' },
            { n: '03', t: 'Adults only', d: 'Sold exclusively to adults 21+. Clear labeling, honest serving information, no shortcuts.' },
          ].map((v, i) => (
            <article key={v.n} className="values__card" data-reveal data-delay={i * 0.08} data-tilt>
              <span className="values__n">{v.n}</span>
              <h3>{v.t}</h3>
              <p>{v.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="numbers">
        <div className="numbers__item" data-reveal><b data-count="5">0</b><span>Fruit flavors</span></div>
        <div className="numbers__item" data-reveal data-delay="0.08"><b data-count="10">0</b><span>Tablets per bottle</span></div>
        <div className="numbers__item" data-reveal data-delay="0.16"><b><span data-count="21">0</span>+</b><span>Adults only, always</span></div>
      </section>

      <section className="about__film">
        <video src="/video/breeze-2.mp4" poster="/video/breeze-2.jpg" muted loop playsInline autoPlay preload="metadata" data-par="6" />
        <div className="about__filmCopy">
          <p className="eyebrow">{p.name}</p>
          <h2 className="h2" data-split>Light enough to carry anywhere.</h2>
        </div>
      </section>
    </div>
  )
}
