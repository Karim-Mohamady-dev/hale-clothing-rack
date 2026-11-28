import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, MagnifyingGlass, Minus, Plus, ShoppingBag, Trash, X } from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type Cat = 'coat' | 'blazer' | 'jacket'
type Style = 'trench' | 'wool' | 'blazer' | 'denim' | 'bomber' | 'field' | 'quilted' | 'chore'
type ColorOpt = { en: string; ar: string; hex: string }
type SizeOpt = { label: string; out: boolean }
type Product = { id: string; nameKey: string; descKey: string; cat: Cat; style: Style; price: number; colors: ColorOpt[]; sizes: SizeOpt[] }
type CartItem = { id: string; size: string; colorHex: string; colorName: string; qty: number; price: number }
type Fly = { x: number; y: number; dx: number; dy: number; color: string; style: Style; key: number }

const SIZES = (out: string[]): SizeOpt[] => ['XS', 'S', 'M', 'L', 'XL'].map((label) => ({ label, out: out.includes(label) }))

const PRODUCTS: Product[] = [
  { id: 'marlowe', nameKey: 'p1Name', descKey: 'p1Desc', cat: 'coat', style: 'trench', price: 320, colors: [{ en: 'Stone', ar: 'حجري', hex: '#cbb89a' }, { en: 'Sage', ar: 'مريمي', hex: '#8a9a7b' }, { en: 'Navy', ar: 'كحلي', hex: '#33415c' }], sizes: SIZES(['XS']) },
  { id: 'alder', nameKey: 'p2Name', descKey: 'p2Desc', cat: 'coat', style: 'wool', price: 295, colors: [{ en: 'Camel', ar: 'جملي', hex: '#b98a5a' }, { en: 'Charcoal', ar: 'فحمي', hex: '#4a4a48' }, { en: 'Cream', ar: 'كريمي', hex: '#e8e0cd' }], sizes: SIZES(['XL']) },
  { id: 'sutton', nameKey: 'p3Name', descKey: 'p3Desc', cat: 'blazer', style: 'blazer', price: 210, colors: [{ en: 'Sage', ar: 'مريمي', hex: '#7d8b6f' }, { en: 'Navy', ar: 'كحلي', hex: '#33415c' }, { en: 'Sand', ar: 'رملي', hex: '#d3c4a3' }], sizes: SIZES([]) },
  { id: 'linden', nameKey: 'p4Name', descKey: 'p4Desc', cat: 'blazer', style: 'blazer', price: 185, colors: [{ en: 'Oat', ar: 'شوفاني', hex: '#ddd3bd' }, { en: 'Sky', ar: 'سماوي', hex: '#a8c0c8' }, { en: 'Sage', ar: 'مريمي', hex: '#8a9a7b' }], sizes: SIZES(['S']) },
  { id: 'denim', nameKey: 'p5Name', descKey: 'p5Desc', cat: 'jacket', style: 'denim', price: 145, colors: [{ en: 'Indigo', ar: 'نيلي', hex: '#4a6582' }, { en: 'Washed Blue', ar: 'أزرق مغسول', hex: '#8fa8bf' }, { en: 'Ecru', ar: 'إكرو', hex: '#e2d9c2' }], sizes: SIZES(['M']) },
  { id: 'avery', nameKey: 'p6Name', descKey: 'p6Desc', cat: 'jacket', style: 'bomber', price: 165, colors: [{ en: 'Olive', ar: 'زيتوني', hex: '#6b7050' }, { en: 'Blush', ar: 'وردي', hex: '#d9a7a0' }, { en: 'Navy', ar: 'كحلي', hex: '#33415c' }], sizes: SIZES([]) },
  { id: 'rowan', nameKey: 'p7Name', descKey: 'p7Desc', cat: 'jacket', style: 'field', price: 175, colors: [{ en: 'Khaki', ar: 'كاكي', hex: '#a89f7d' }, { en: 'Olive', ar: 'زيتوني', hex: '#6b7050' }, { en: 'Stone', ar: 'حجري', hex: '#cbb89a' }], sizes: SIZES(['XS', 'XL']) },
  { id: 'wren', nameKey: 'p8Name', descKey: 'p8Desc', cat: 'jacket', style: 'quilted', price: 135, colors: [{ en: 'Sage', ar: 'مريمي', hex: '#8a9a7b' }, { en: 'Cream', ar: 'كريمي', hex: '#e8e0cd' }, { en: 'Slate', ar: 'رمادي مزرق', hex: '#7a8a99' }], sizes: SIZES(['L']) },
  { id: 'chore', nameKey: 'p9Name', descKey: 'p9Desc', cat: 'jacket', style: 'chore', price: 95, colors: [{ en: 'Natural Canvas', ar: 'قماش طبيعي', hex: '#d8cdb4' }, { en: 'Sage', ar: 'مريمي', hex: '#7d8b6f' }, { en: 'Denim Blue', ar: 'أزرق دنيم', hex: '#5a7186' }], sizes: SIZES(['S']) },
]

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.min(255, Math.max(0, (n >> 16) + amt))
  const g = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + amt))
  const b = Math.min(255, Math.max(0, (n & 0xff) + amt))
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')
}

/** Original SVG garment illustrations — one shape per style, recolored live. */
function GarmentArt({ color, style, large }: { color: string; style: Style; large?: boolean }) {
  const dark = shade(color, -32)
  const light = shade(color, 30)
  const w = large ? 250 : 160
  const h = large ? 300 : 200
  const long = style === 'trench' || style === 'wool'
  const bodyBottom = long ? 196 : 152
  return (
    <svg viewBox="0 0 170 210" width={w} height={h} role="img" aria-label={`${style} illustration`}>
      {/* sleeves */}
      <path d="M52 44 L34 92 L18 84 L40 34 L58 28 L64 54 Z" fill={color} stroke={dark} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M118 44 L136 92 L152 84 L130 34 L112 28 L106 54 Z" fill={color} stroke={dark} strokeWidth="2.5" strokeLinejoin="round" />
      {/* body */}
      <path d={`M52 40 L118 40 L118 ${bodyBottom} L52 ${bodyBottom} Z`} fill={color} stroke={dark} strokeWidth="2.5" strokeLinejoin="round" />
      {/* collar / lapels */}
      {style === 'blazer' ? (
        <>
          <path d="M70 34 L85 62 L100 34 L100 48 L85 74 L70 48 Z" fill={light} stroke={dark} strokeWidth="2" />
          <path d="M70 34 L85 62 L78 66 L64 40 Z" fill={shade(color, -14)} />
          <path d="M100 34 L85 62 L92 66 L106 40 Z" fill={shade(color, -14)} />
          <rect x="98" y="96" width="14" height="10" rx="1" fill="#f7f5ef" stroke={dark} strokeWidth="1.5" />
          <circle cx="85" cy="96" r="2.5" fill={dark} /><circle cx="85" cy="112" r="2.5" fill={dark} />
          <line x1="85" y1="62" x2="85" y2={bodyBottom} stroke={dark} strokeWidth="1.5" opacity="0.5" />
        </>
      ) : style === 'trench' ? (
        <>
          <path d="M66 32 L85 58 L104 32 L104 46 L85 70 L66 46 Z" fill={shade(color, -14)} stroke={dark} strokeWidth="2" />
          <rect x="46" y="118" width="78" height="10" rx="5" fill={dark} opacity="0.85" />
          <rect x="78" y="116" width="14" height="14" rx="2" fill="none" stroke={light} strokeWidth="2" />
          <line x1="85" y1="70" x2="85" y2={bodyBottom} stroke={dark} strokeWidth="2" opacity="0.6" />
          <circle cx="85" cy="86" r="2.5" fill={dark} /><circle cx="85" cy="102" r="2.5" fill={dark} />
          <line x1="40" y1="52" x2="52" y2="56" stroke={dark} strokeWidth="2" /><line x1="130" y1="52" x2="118" y2="56" stroke={dark} strokeWidth="2" />
        </>
      ) : style === 'wool' ? (
        <>
          <path d="M68 32 L85 56 L102 32 L102 46 L85 68 L68 46 Z" fill={shade(color, -14)} stroke={dark} strokeWidth="2" />
          <line x1="85" y1="68" x2="85" y2={bodyBottom} stroke={dark} strokeWidth="2" opacity="0.5" />
          <circle cx="85" cy="84" r="2.5" fill={dark} /><circle cx="85" cy="102" r="2.5" fill={dark} /><circle cx="85" cy="120" r="2.5" fill={dark} />
          <rect x="56" y="140" width="20" height="16" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
          <rect x="94" y="140" width="20" height="16" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
        </>
      ) : style === 'denim' ? (
        <>
          <path d="M64 32 L85 50 L106 32 L106 44 L85 60 L64 44 Z" fill={shade(color, -18)} stroke={dark} strokeWidth="2" />
          <line x1="85" y1="60" x2="85" y2={bodyBottom} stroke={light} strokeWidth="2" strokeDasharray="4 3" />
          <rect x="54" y="72" width="22" height="16" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
          <rect x="94" y="72" width="22" height="16" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
          <circle cx="85" cy="80" r="2.5" fill="#b4532a" /><circle cx="85" cy="98" r="2.5" fill="#b4532a" /><circle cx="85" cy="116" r="2.5" fill="#b4532a" />
        </>
      ) : style === 'bomber' ? (
        <>
          <path d="M62 34 C62 22 108 22 108 34 L108 48 L62 48 Z" fill={shade(color, -16)} stroke={dark} strokeWidth="2" />
          <line x1="85" y1="48" x2="85" y2={bodyBottom - 12} stroke={dark} strokeWidth="2.5" />
          <rect x="52" y={bodyBottom - 12} width="66" height="12" rx="4" fill={shade(color, -18)} stroke={dark} strokeWidth="1.5" />
          <rect x="56" y="92" width="20" height="14" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
          <rect x="94" y="92" width="20" height="14" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
        </>
      ) : style === 'field' ? (
        <>
          <path d="M64 32 L85 50 L106 32 L106 44 L85 60 L64 44 Z" fill={shade(color, -18)} stroke={dark} strokeWidth="2" />
          <line x1="85" y1="60" x2="85" y2={bodyBottom} stroke={dark} strokeWidth="2" opacity="0.5" />
          <rect x="54" y="70" width="22" height="18" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
          <rect x="94" y="70" width="22" height="18" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
          <rect x="54" y="104" width="22" height="18" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
          <rect x="94" y="104" width="22" height="18" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
          <circle cx="85" cy="82" r="2.5" fill={dark} /><circle cx="85" cy="98" r="2.5" fill={dark} />
        </>
      ) : style === 'quilted' ? (
        <>
          <path d="M62 34 C62 22 108 22 108 34 L108 50 L62 50 Z" fill={shade(color, -16)} stroke={dark} strokeWidth="2" />
          <line x1="85" y1="50" x2="85" y2={bodyBottom} stroke={dark} strokeWidth="1.5" opacity="0.5" />
          {[66, 90, 114, 138].map((y) => <line key={y} x1="52" y1={y} x2="118" y2={y} stroke={dark} strokeWidth="1" opacity="0.35" />)}
          <path d="M52 66 L118 138 M118 66 L52 138" stroke={dark} strokeWidth="1" opacity="0.25" />
        </>
      ) : (
        <>
          <path d="M64 32 L85 50 L106 32 L106 44 L85 60 L64 44 Z" fill={shade(color, -18)} stroke={dark} strokeWidth="2" />
          <line x1="85" y1="60" x2="85" y2={bodyBottom} stroke={dark} strokeWidth="2" opacity="0.5" />
          <rect x="54" y="96" width="24" height="22" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
          <rect x="92" y="96" width="24" height="22" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
          <rect x="56" y="70" width="20" height="14" rx="2" fill={light} stroke={dark} strokeWidth="1.5" />
          <circle cx="85" cy="80" r="2.5" fill={dark} /><circle cx="85" cy="94" r="2.5" fill={dark} />
        </>
      )}
    </svg>
  )
}

function Hanger() {
  return (
    <svg viewBox="0 0 60 26" width="54" height="24" aria-hidden="true">
      <path d="M30 2 a5 5 0 1 1 5 5" fill="none" stroke="#a08c5b" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M30 7 L30 14 L5 24 Q30 29 55 24 Z" fill="none" stroke="#8a7a5a" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}

function loadCart(): CartItem[] {
  try { const raw = localStorage.getItem('hale-rack-cart'); return raw ? (JSON.parse(raw) as CartItem[]) : [] } catch { return [] }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [filter, setFilter] = useState<'all' | Cat>('all')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<CartItem[]>(loadCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [selected, setSelected] = useState<Product | null>(null)
  const [selSize, setSelSize] = useState('')
  const [selColor, setSelColor] = useState(0)
  const [fly, setFly] = useState<Fly | null>(null)
  const [badgePop, setBadgePop] = useState(0)
  const [toast, setToast] = useState('')
  const [step, setStep] = useState<'cart' | 'form' | 'success'>('cart')
  const [orderNo, setOrderNo] = useState('')
  const [form, setForm] = useState({ name: '', email: '', address: '', city: '' })
  const [formErr, setFormErr] = useState('')
  const [news, setNews] = useState('')
  const [newsMsg, setNewsMsg] = useState('')
  const cartBtnRef = useRef<HTMLButtonElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ down: boolean; startX: number; scrollLeft: number }>({ down: false, startX: 0, scrollLeft: 0 })

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try { localStorage.setItem('hale-rack-lang', lang) } catch { /* ignore */ }
  }, [lang])
  useEffect(() => { try { localStorage.setItem('hale-rack-cart', JSON.stringify(cart)) } catch { /* ignore */ } }, [cart])
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(''), 2200); return () => clearTimeout(id) }, [toast])

  const count = cart.reduce((s, i) => s + i.qty, 0)
  const subtotal = cart.reduce((s, i) => s + i.qty * i.price, 0)
  const shipping = subtotal === 0 || subtotal >= 150 ? 0 : 9

  const visible = useMemo(() => PRODUCTS.filter((p) => {
    if (filter !== 'all' && p.cat !== filter) return false
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      if (!t(p.nameKey).toLowerCase().includes(q) && !p.id.includes(q)) return false
    }
    return true
  }), [filter, query, t])

  function openProduct(p: Product) {
    setSelected(p)
    setSelColor(0)
    const first = p.sizes.find((s) => !s.out)
    setSelSize(first ? first.label : '')
  }

  function addToCart(p: Product, size: string, colorIdx: number, fromEl: HTMLElement | null) {
    const color = p.colors[colorIdx] ?? p.colors[0]
    const item: CartItem = { id: p.id, size, colorHex: color.hex, colorName: lang === 'ar' ? color.ar : color.en, qty: 1, price: p.price }
    const doAdd = () => {
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.id === item.id && i.size === item.size && i.colorHex === item.colorHex)
        if (idx >= 0) { const next = [...prev]; next[idx] = { ...next[idx], qty: next[idx].qty + 1 }; return next }
        return [...prev, item]
      })
      setBadgePop((n) => n + 1)
      setToast(t('added'))
    }
    if (fromEl && cartBtnRef.current) {
      const a = fromEl.getBoundingClientRect()
      const b = cartBtnRef.current.getBoundingClientRect()
      setFly({ x: a.left + a.width / 2 - 30, y: a.top + a.height / 2 - 40, dx: b.left + b.width / 2 - (a.left + a.width / 2 - 30), dy: b.top + b.height / 2 - (a.top + a.height / 2 - 40), color: color.hex, style: p.style, key: Date.now() })
      setTimeout(() => { setFly(null); doAdd() }, 660)
    } else { doAdd() }
  }

  function quickAdd(p: Product, e: React.MouseEvent<HTMLButtonElement>) {
    const first = p.sizes.find((s) => !s.out)
    if (!first) return
    addToCart(p, first.label, 0, e.currentTarget)
  }

  function placeOrder() {
    if (!form.name.trim()) { setFormErr(t('errName')); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { setFormErr(t('errEmail')); return }
    if (!form.address.trim()) { setFormErr(t('errAddress')); return }
    if (!form.city.trim()) { setFormErr(t('errCity')); return }
    setFormErr('')
    setOrderNo('HALE-' + String(Math.floor(1000 + Math.random() * 9000)))
    setStep('success')
    setCart([])
  }

  function subscribe() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(news.trim())) { setNewsMsg(t('newsInvalid')); return }
    setNewsMsg(t('newsSuccess')); setNews('')
  }

  const scrollRail = (dir: number) => railRef.current?.scrollBy({ left: dir * 420, behavior: 'smooth' })
  const catLabel = (c: Cat) => c === 'coat' ? t('catCoat') : c === 'blazer' ? t('catBlazer') : t('catJacket')

  return (
    <div className="min-h-screen bg-[#faf9f4] text-[#2e3229]">
      <header className="sticky top-0 z-40 border-b border-[#e5e0d3] bg-[#faf9f4]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold tracking-[0.3em] text-[#5f7052]">HALE</span>
            <span className="hidden text-[11px] uppercase tracking-widest text-[#8a8a7a] md:block">{t('brandTag')}</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <a href="#rail" className="hover:text-[#5f7052]">{t('navRail')}</a>
            <a href="#shop" className="hover:text-[#5f7052]">{t('navShop')}</a>
            <a href="#about" className="hover:text-[#5f7052]">{t('navAbout')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="rounded-full border border-[#c9c2ae] px-3 py-1.5 text-sm font-medium hover:border-[#5f7052] hover:text-[#5f7052]">{t('langToggle')}</button>
            <button ref={cartBtnRef} onClick={() => { setCartOpen(true); setStep('cart') }} className="relative flex items-center gap-2 rounded-full bg-[#5f7052] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4c5a41]" aria-label={t('navCart')}>
              <ShoppingBag size={20} />
              <span className="hidden sm:inline">{t('navCart')}</span>
              <span key={badgePop} className={`absolute -top-2 -end-2 grid h-6 w-6 place-items-center rounded-full bg-[#2e3229] text-xs font-bold text-white ${badgePop ? 'badge-pop' : ''}`}>{count}</span>
            </button>
          </div>
        </div>
      </header>

      <section id="top" className="mx-auto max-w-7xl px-4 pb-8 pt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#7d8b6f]">{t('heroKicker')}</p>
        <h1 className="mt-3 font-display text-6xl font-semibold leading-none sm:text-8xl">{t('heroTitle')}<br /><em className="text-[#5f7052]">{t('heroTitle2')}</em></h1>
        <p className="mt-5 max-w-2xl text-lg font-light text-[#5c6152]">{t('heroSub')}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#rail" className="rounded-full bg-[#2e3229] px-6 py-3 font-medium text-white hover:bg-[#5f7052]">{t('heroCtaBrowse')}</a>
          <a href="#how" className="rounded-full border border-[#2e3229] px-6 py-3 font-medium hover:bg-white">{t('heroCtaHow')}</a>
        </div>
        <div className="mt-9 grid grid-cols-3 gap-3">
          {[[t('heroStat1'), t('heroStat1Sub')], [t('heroStat2'), t('heroStat2Sub')], [t('heroStat3'), t('heroStat3Sub')]].map(([a, b]) => (
            <div key={a} className="rounded-2xl border border-[#e5e0d3] bg-white/70 p-4">
              <p className="font-display text-xl font-semibold sm:text-2xl">{a}</p>
              <p className="text-xs text-[#8a8a7a] sm:text-sm">{b}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 inline-block rounded-full bg-[#eef0e6] px-3 py-1 text-xs font-medium text-[#5f7052]">{t('demoNote')}</p>
      </section>

      <section id="rail" className="border-y border-[#e5e0d3] bg-white py-10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-4xl font-semibold sm:text-5xl">{t('railTitle')}</h2>
              <p className="mt-1 font-light text-[#5c6152]">{t('railSub')}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => scrollRail(-1)} className="grid h-10 w-10 place-items-center rounded-full border border-[#c9c2ae] hover:border-[#5f7052] hover:text-[#5f7052]" aria-label="Scroll left"><ArrowLeft size={20} /></button>
              <button onClick={() => scrollRail(1)} className="grid h-10 w-10 place-items-center rounded-full border border-[#c9c2ae] hover:border-[#5f7052] hover:text-[#5f7052]" aria-label="Scroll right"><ArrowRight size={20} /></button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {([['all', t('filterAll')], ['coat', t('filterCoats')], ['blazer', t('filterBlazers')], ['jacket', t('filterJackets')]] as const).map(([v, label]) => (
              <button key={v} onClick={() => setFilter(v)} className={`rounded-full px-4 py-2 text-sm font-medium ${filter === v ? 'bg-[#5f7052] text-white' : 'border border-[#c9c2ae] bg-white hover:border-[#5f7052]'}`}>{label}</button>
            ))}
            <div className="relative ms-auto w-full sm:w-64">
              <MagnifyingGlass size={18} className="absolute start-3 top-1/2 -translate-y-1/2 text-[#8a8a7a]" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('searchPlaceholder')} className="w-full rounded-full border border-[#c9c2ae] bg-[#faf9f4] py-2 ps-10 pe-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#7d8b6f]" />
            </div>
            <span className="text-sm text-[#8a8a7a]">{visible.length} {t('showing')}</span>
          </div>

          <div className="mt-10">
            <div className="h-[3px] rounded-full bg-[#c9b896]" />
            <div
              ref={railRef}
              className="rail-scroll flex gap-2 overflow-x-auto pb-2 pt-1"
              onPointerDown={(e) => { dragRef.current = { down: true, startX: e.clientX, scrollLeft: railRef.current?.scrollLeft ?? 0 } }}
              onPointerMove={(e) => { if (dragRef.current.down && railRef.current) railRef.current.scrollLeft = dragRef.current.scrollLeft - (e.clientX - dragRef.current.startX) }}
              onPointerUp={() => { dragRef.current.down = false }}
              onPointerLeave={() => { dragRef.current.down = false }}
            >
              {visible.map((p, i) => (
                <button key={p.id} onClick={() => openProduct(p)} className="group w-[190px] shrink-0 text-start focus:outline-none" aria-label={t('viewDetails') + ' — ' + t(p.nameKey)}>
                  <div className="garment-sway flex flex-col items-center" style={{ animationDelay: `${i * 0.35}s` }}>
                    <Hanger />
                    <div className="transition-transform group-hover:-translate-y-1"><GarmentArt color={p.colors[0].hex} style={p.style} /></div>
                  </div>
                  <div className="mt-1 rounded-xl border border-[#e5e0d3] bg-[#faf9f4] p-3 text-center group-hover:border-[#7d8b6f]">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7d8b6f]">{catLabel(p.cat)}</p>
                    <p className="font-medium">{t(p.nameKey)}</p>
                    <p className="font-display text-xl font-semibold text-[#5f7052]">${p.price}</p>
                    <p className="mt-1 text-xs font-medium underline">{t('viewDetails')}</p>
                  </div>
                </button>
              ))}
              {visible.length === 0 && <p className="py-10 text-[#5c6152]">{t('noResults')}</p>}
            </div>
            <p className="mt-2 text-center text-sm font-light text-[#8a8a7a]">{t('railHint')}</p>
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="font-display text-4xl font-semibold">{t('howTitle')}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[[t('how1Title'), t('how1Text')], [t('how2Title'), t('how2Text')], [t('how3Title'), t('how3Text')]].map(([a, b]) => (
            <div key={a} className="rounded-2xl border border-[#e5e0d3] bg-white p-5"><p className="font-display text-2xl font-semibold">{a}</p><p className="mt-2 font-light text-[#5c6152]">{b}</p></div>
          ))}
        </div>
      </section>

      <section id="shop" className="mx-auto max-w-7xl px-4 pb-12">
        <h2 className="font-display text-4xl font-semibold">{t('gridTitle')}</h2>
        <p className="mt-1 font-light text-[#5c6152]">{t('gridSub')}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <article key={p.id} className="overflow-hidden rounded-2xl border border-[#e5e0d3] bg-white">
              <button onClick={() => openProduct(p)} className="flex w-full flex-col items-center bg-[#f3f1e8] pt-4">
                <Hanger />
                <GarmentArt color={p.colors[0].hex} style={p.style} />
              </button>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7d8b6f]">{catLabel(p.cat)}</p>
                    <h3 className="font-medium">{t(p.nameKey)}</h3>
                    <p className="text-sm font-light text-[#5c6152]">{t(p.descKey)}</p>
                  </div>
                  <p className="font-display text-2xl font-semibold text-[#5f7052]">${p.price}</p>
                </div>
                <div className="mt-3 flex gap-2">
                  <button onClick={(e) => quickAdd(p, e)} className="flex-1 rounded-full bg-[#5f7052] py-2.5 text-sm font-medium text-white hover:bg-[#4c5a41]">{t('quickAdd')}</button>
                  <button onClick={() => openProduct(p)} className="rounded-full border border-[#2e3229] px-4 py-2.5 text-sm font-medium hover:bg-[#faf9f4]">{t('viewDetails')}</button>
                </div>
                <div className="mt-3 flex items-center gap-1.5">
                  {p.colors.map((c) => <span key={c.hex} className="h-5 w-5 rounded-full border border-[#c9c2ae]" style={{ background: c.hex }} title={lang === 'ar' ? c.ar : c.en} />)}
                  <span className="ms-1 text-xs text-[#8a8a7a]">{p.sizes.filter((s) => !s.out).map((s) => s.label).join(' · ')}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="about" className="border-t border-[#e5e0d3] bg-white py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl font-semibold">{t('aboutTitle')}</h2>
            <p className="mt-3 font-light text-[#5c6152]">{t('aboutText')}</p>
            <p className="mt-3 text-sm text-[#8a8a7a]">{t('shippingNote')}</p>
          </div>
          <div className="rounded-2xl bg-[#5f7052] p-6 text-white">
            <h3 className="font-display text-3xl font-semibold">{t('newsTitle')}</h3>
            <p className="mt-1 text-sm font-light text-white/80">{t('newsSub')}</p>
            <div className="mt-4 flex gap-2">
              <input value={news} onChange={(e) => { setNews(e.target.value); setNewsMsg('') }} placeholder={t('newsPlaceholder')} type="email" className="min-w-0 flex-1 rounded-full bg-white/15 px-4 py-2.5 text-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/60" />
              <button onClick={subscribe} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#5f7052] hover:bg-[#f3f1e8]">{t('newsButton')}</button>
            </div>
            {newsMsg && <p className="mt-2 text-sm font-medium">{newsMsg}</p>}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e5e0d3] bg-[#f3f1e8] py-8 text-[#5c6152]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-sm">
          <p className="font-display text-2xl font-bold tracking-[0.3em] text-[#5f7052]">HALE</p>
          <p>{t('footerShop')} · {t('footerShipping')} · {t('footerHelp')} · {t('footerContact')}</p>
          <p>© 2026 HALE — {t('footerRights')}</p>
        </div>
        <p className="mx-auto mt-4 max-w-7xl px-4 text-xs text-[#8a8a7a]">{t('footerNote')}</p>
      </footer>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onClick={() => setSelected(null)}>
          <div className="fade-up max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7d8b6f]">{catLabel(selected.cat)}</p>
                <h3 className="font-display text-4xl font-semibold">{t(selected.nameKey)}</h3>
                <p className="font-display text-2xl font-semibold text-[#5f7052]">${selected.price}</p>
              </div>
              <button onClick={() => setSelected(null)} className="grid h-10 w-10 place-items-center rounded-full bg-[#f3f1e8] hover:bg-[#e5e0d3]" aria-label={t('close')}><X size={20} /></button>
            </div>
            <div className="mt-4 flex justify-center rounded-2xl bg-[#f3f1e8] py-4">
              <div className="flex flex-col items-center"><Hanger /><GarmentArt color={selected.colors[selColor].hex} style={selected.style} large /></div>
            </div>
            <p className="mt-4 font-light text-[#5c6152]">{t(selected.descKey)}</p>
            <div className="mt-5">
              <p className="font-medium">{t('sizeLabel')}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.sizes.map((s) => (
                  <button key={s.label} disabled={s.out} onClick={() => setSelSize(s.label)} className={`h-11 min-w-11 rounded-full border px-3 font-medium ${s.out ? 'cursor-not-allowed border-[#e5e0d3] text-[#c9c2ae] line-through' : selSize === s.label ? 'border-[#5f7052] bg-[#5f7052] text-white' : 'border-[#c9c2ae] hover:border-[#5f7052]'}`}>{s.label}</button>
                ))}
              </div>
              {selected.sizes.some((s) => s.out) && <p className="mt-1 text-xs text-[#8a8a7a]">{t('soldOut')}</p>}
            </div>
            <div className="mt-5">
              <p className="font-medium">{t('colorLabel')}: {lang === 'ar' ? selected.colors[selColor].ar : selected.colors[selColor].en}</p>
              <div className="mt-2 flex gap-2">
                {selected.colors.map((c, i) => (
                  <button key={c.hex} onClick={() => setSelColor(i)} aria-label={lang === 'ar' ? c.ar : c.en} className={`h-10 w-10 rounded-full border-4 ${i === selColor ? 'border-[#2e3229]' : 'border-transparent'} ring-1 ring-[#c9c2ae]`} style={{ background: c.hex }} />
                ))}
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-2 text-sm">
              <div className="rounded-xl bg-[#f3f1e8] p-3"><dt className="font-medium">{t('fabricLabel')}</dt><dd className="font-light text-[#5c6152]">{t('fabricValue')}</dd></div>
              <div className="rounded-xl bg-[#f3f1e8] p-3"><dt className="font-medium">{t('fitLabel')}</dt><dd className="font-light text-[#5c6152]">{t('fitValue')}</dd></div>
              <div className="rounded-xl bg-[#f3f1e8] p-3"><dt className="font-medium">{t('careLabel')}</dt><dd className="font-light text-[#5c6152]">{t('careValue')}</dd></div>
            </dl>
            {!selSize && <p className="mt-3 text-sm font-medium text-red-600">{t('selectSizeFirst')}</p>}
            <button
              disabled={!selSize}
              onClick={(e) => { if (selected && selSize) { addToCart(selected, selSize, selColor, e.currentTarget); setSelected(null) } }}
              className="mt-5 w-full rounded-full bg-[#5f7052] py-3.5 font-semibold text-white hover:bg-[#4c5a41] disabled:cursor-not-allowed disabled:bg-[#e5e0d3] disabled:text-[#8a8a7a]"
            >{t('addToCart')} — ${selected.price}</button>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/40" onClick={() => setCartOpen(false)}>
          <aside className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#e5e0d3] p-4">
              <h3 className="font-display text-3xl font-semibold">{step === 'success' ? t('orderSuccessTitle') : step === 'form' ? t('checkoutTitle') : t('cartTitle')}</h3>
              <button onClick={() => setCartOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-[#f3f1e8]" aria-label={t('close')}><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {step === 'success' ? (
                <div className="text-center">
                  <p className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#eef0e6] text-[#5f7052]"><Check size={32} weight="bold" /></p>
                  <p className="mt-4 font-medium">{t('orderNumber')}: {orderNo}</p>
                  <p className="mt-2 font-light text-[#5c6152]">{t('orderSuccessText')}</p>
                  <button onClick={() => { setCartOpen(false); setStep('cart') }} className="mt-6 w-full rounded-full bg-[#2e3229] py-3 font-medium text-white">{t('backToShop')}</button>
                </div>
              ) : step === 'form' ? (
                <div className="space-y-3">
                  {([['name', t('checkoutName'), 'text'], ['email', t('checkoutEmail'), 'email'], ['address', t('checkoutAddress'), 'text'], ['city', t('checkoutCity'), 'text']] as const).map(([k, label, type]) => (
                    <label key={k} className="block">
                      <span className="text-sm font-medium">{label}</span>
                      <input type={type} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="mt-1 w-full rounded-xl border border-[#c9c2ae] px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#7d8b6f]" />
                    </label>
                  ))}
                  {formErr && <p className="text-sm font-medium text-red-600">{formErr}</p>}
                  <button onClick={placeOrder} className="w-full rounded-full bg-[#5f7052] py-3 font-semibold text-white hover:bg-[#4c5a41]">{t('placeOrder')} — ${subtotal + shipping}</button>
                  <button onClick={() => setStep('cart')} className="w-full rounded-full border border-[#2e3229] py-2.5 font-medium">{t('continueShopping')}</button>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-10 text-center">
                  <ShoppingBag size={48} className="mx-auto text-[#c9c2ae]" />
                  <p className="mt-4 font-medium">{t('cartEmpty')}</p>
                  <p className="font-light text-[#5c6152]">{t('cartEmptyHint')}</p>
                  <button onClick={() => setCartOpen(false)} className="mt-6 rounded-full bg-[#2e3229] px-6 py-3 font-medium text-white">{t('cartBrowse')}</button>
                </div>
              ) : (
                <>
                  <ul className="space-y-3">
                    {cart.map((item, idx) => {
                      const p = PRODUCTS.find((x) => x.id === item.id)!
                      return (
                        <li key={idx} className="flex gap-3 rounded-2xl bg-[#faf9f4] p-3">
                          <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f3f1e8]"><div style={{ transform: 'scale(0.42)' }}><GarmentArt color={item.colorHex} style={p.style} /></div></div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium">{t(p.nameKey)}</p>
                            <p className="text-xs text-[#8a8a7a]">{item.size} · {item.colorName}</p>
                            <p className="font-medium">${item.price}</p>
                            <div className="mt-1 flex items-center gap-2">
                              <button onClick={() => setCart(cart.map((c, i) => i === idx ? { ...c, qty: Math.max(1, c.qty - 1) } : c))} className="grid h-7 w-7 place-items-center rounded-full bg-white ring-1 ring-[#c9c2ae]" aria-label="Decrease"><Minus size={14} /></button>
                              <span className="font-medium">{item.qty}</span>
                              <button onClick={() => setCart(cart.map((c, i) => i === idx ? { ...c, qty: c.qty + 1 } : c))} className="grid h-7 w-7 place-items-center rounded-full bg-white ring-1 ring-[#c9c2ae]" aria-label="Increase"><Plus size={14} /></button>
                              <button onClick={() => setCart(cart.filter((_, i) => i !== idx))} className="ms-auto flex items-center gap-1 text-xs font-medium text-red-600"><Trash size={14} />{t('remove')}</button>
                            </div>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                  <button onClick={() => setCart([])} className="mt-3 text-sm font-medium text-[#8a8a7a] underline">{t('clearCart')}</button>
                  <dl className="mt-4 space-y-1 border-t border-[#e5e0d3] pt-4 text-sm">
                    <div className="flex justify-between"><dt>{t('subtotal')}</dt><dd className="font-medium">${subtotal}</dd></div>
                    <div className="flex justify-between"><dt>{t('shipping')}</dt><dd className="font-medium">{shipping === 0 ? t('shippingFree') : '$' + shipping}</dd></div>
                    <div className="flex justify-between text-base"><dt className="font-medium">{t('total')}</dt><dd className="font-medium">${subtotal + shipping}</dd></div>
                  </dl>
                  <button onClick={() => setStep('form')} className="mt-4 w-full rounded-full bg-[#5f7052] py-3 font-semibold text-white hover:bg-[#4c5a41]">{t('checkout')} — ${subtotal + shipping}</button>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {fly && (
        <div key={fly.key} className="fly-clone pointer-events-none fixed z-[60] h-20 w-16" style={{ left: fly.x, top: fly.y, ['--dx' as string]: fly.dx + 'px', ['--dy' as string]: fly.dy + 'px' }}>
          <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl shadow-xl" style={{ background: fly.color }}>
            <div style={{ transform: 'scale(0.38)' }}><GarmentArt color={fly.color} style={fly.style} /></div>
          </div>
        </div>
      )}

      {toast && <p className="fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 whitespace-nowrap rounded-full bg-[#2e3229] px-5 py-2.5 font-medium text-white shadow-xl">{toast}</p>}
    </div>
  )
}
