import { useEffect, useRef, useState } from 'react';
import { useNavigate }  from 'react-router-dom';
import { useAuth }      from '../context/AuthContext.jsx';
import AuthModal        from '../components/AuthModal.jsx';
import BookingModal     from '../components/BookingModal.jsx';
import { initHeroScene, destroyHeroScene } from '../three/HeroScene.js';
import { animateHero, animateCounters, initScrollReveal } from '../animations/gsap.js';
import {
  FEATURES, SERVICES, PLANS, TESTIMONIALS,
  HOW_STEPS, REWARD_LEVELS, BADGES
} from '../utils/constants.js';

export default function LandingPage() {
  const { user } = useAuth();
  const canvasRef   = useRef(null);
  const [showAuth,    setShowAuth]    = useState(false);
  const [bookService, setBookService] = useState(null);
  const navigate = useNavigate();

  /* ── Three.js hero ─────────────────────────────────────── */
  useEffect(() => {
    const handler = () => {
      if (canvasRef.current) {
        initHeroScene(canvasRef.current);
        animateHero();
        animateCounters();
        setTimeout(initScrollReveal, 100);
      }
    };
    window.addEventListener('splash:done', handler);
    // Also try immediately (if splash already done)
    setTimeout(() => {
      if (canvasRef.current && document.getElementById('splash')?.style.display === 'none') {
        handler();
      }
    }, 2000);
    return () => {
      window.removeEventListener('splash:done', handler);
      destroyHeroScene();
    };
  }, []);

  const handleBook = (service) => user ? setBookService(service) : setShowAuth(true);

  return (
    <>
      {showAuth    && <AuthModal     onClose={() => setShowAuth(false)} />}
      {bookService && <BookingModal  service={bookService} onClose={() => setBookService(null)} />}

      {/* ── HERO ──────────────────────────────────────────── */}
      <section className="hero-section" id="hero">
        <canvas ref={canvasRef} id="hero-canvas" />
        <div className="hero-overlay" />
        <div className="hero-grid-bg" />

        <div className="relative z-10 text-center max-w-4xl px-6 mx-auto">
          {/* Badge */}
          <div className="hero-badge inline-flex items-center gap-2 px-4 py-1.5 border border-rr-border2 rounded-sm mb-8 text-[11px] tracking-[2px] uppercase text-rr-orange bg-rr-orange/5">
            <span className="hero-badge-dot" />
            Available 24/7 across India
          </div>

          {/* Title */}
          <h1 className="hero-title mb-6">
            <span className="line"><span className="word glitch" data-text="MECHANIC">MECHANIC</span></span>
            <span className="line text-rr-text2">ON <span className="text-rr-orange">DEMAND</span></span>
            <span className="line text-rr-chrome tracking-[6px]" style={{ fontSize: '0.65em' }}>WHEREVER YOU ARE</span>
          </h1>

          <p className="word text-rr-text2 text-lg leading-relaxed max-w-xl mx-auto mb-10">
            AI-powered instant mechanic matching. Your breakdown is our emergency. Verified experts, real-time tracking, transparent pricing.
          </p>

          <div className="hero-cta flex items-center justify-center gap-4 flex-wrap">
            {user ? (
              <button onClick={() => navigate('/dashboard')} className="hero-cta-btn btn-rr btn-rr-primary px-9 py-3.5 text-sm tracking-wide">
                Go to Dashboard →
              </button>
            ) : (
              <button onClick={() => setShowAuth(true)} className="hero-cta-btn btn-rr btn-rr-primary px-9 py-3.5 text-sm tracking-wide">
                Book Now — It's Free
              </button>
            )}
            <a href="#features" className="hero-cta-btn btn-rr btn-rr-ghost px-9 py-3.5 text-sm tracking-wide">
              See Features
            </a>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-9 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10">
          <span className="text-[10px] tracking-[3px] uppercase text-rr-text3 font-mono-rr">Scroll</span>
          <div className="w-px h-10 bg-gradient-to-b from-rr-orange to-transparent animate-scroll-line" />
        </div>
      </section>

      {/* ── STATS BAR ─────────────────────────────────────── */}
      <div className="bg-rr-bg2 border-t border-b border-rr-border py-10">
        <div className="max-w-5xl mx-auto px-6 flex flex-wrap justify-center gap-0">
          {[
            { num: 50000, suffix: 'K+', label: 'Happy Customers',   decimal: 0 },
            { num: 8000,  suffix: '+',  label: 'Verified Mechanics', decimal: 0 },
            { num: 4.9,   suffix: '★',  label: 'Average Rating',     decimal: 1 },
            { num: 24,    suffix: '/7', label: 'Emergency Support',  decimal: 0 },
          ].map((s, i) => (
            <div key={i} className="flex-1 min-w-[140px] text-center relative px-6">
              {i > 0 && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-px h-12 bg-rr-border hidden sm:block" />
              )}
              <div className="stat-number" data-counter={s.num} data-suffix={s.suffix} data-decimal={s.decimal}>
                0{s.suffix}
              </div>
              <div className="text-xs text-rr-text3 tracking-widest uppercase mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── MARQUEE ───────────────────────────────────────── */}
      <div className="overflow-hidden border-b border-rr-border py-4 bg-rr-bg2">
        <div className="marquee-wrapper flex gap-12">
          {[...Array(2)].map((_, ri) =>
            ['AI Powered Matching','Verified Mechanics','Real-Time Tracking','Transparent Pricing',
             '24/7 Emergency','Blockchain Records','Reward Points','Multi-Language','On-Demand Service','Safe & Secure'
            ].map((item, i) => (
              <div key={`${ri}-${i}`} className="flex items-center gap-3 text-[11px] tracking-[2px] uppercase text-rr-text3 font-mono-rr whitespace-nowrap">
                <span className="w-1 h-1 bg-rr-orange rounded-full inline-block" />
                {item}
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── HOW IT WORKS ──────────────────────────────────── */}
      <section id="how" className="py-24 px-6 bg-rr-bg">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="section-tag reveal">Process</span>
            <h2 className="font-display text-section text-rr-text reveal">How Ride Raksha Works</h2>
            <p className="text-rr-text2 text-base mt-4 max-w-md mx-auto reveal">
              From breakdown to fixed — seamlessly handled in four simple steps.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 relative">
            <div className="absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-rr-orange/30 to-transparent hidden md:block" />
            {HOW_STEPS.map((s, i) => (
              <div key={i} className="text-center reveal" data-delay={i * 0.1}>
                <div className="w-20 h-20 rounded-full border border-rr-border2 flex items-center justify-center mx-auto mb-6 relative bg-rr-bg2 hover:border-rr-orange hover:shadow-orange-glow transition-all group">
                  <span className="font-display text-2xl text-rr-orange tracking-wider">{s.n}</span>
                  <span className="absolute -top-3 -right-2 text-base bg-rr-bg2 w-7 h-7 flex items-center justify-center rounded-full border border-rr-border">{s.icon}</span>
                </div>
                <h3 className="text-sm font-semibold mb-2 text-rr-text">{s.title}</h3>
                <p className="text-xs text-rr-text3 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────────── */}
      <section id="features" className="py-24 px-6 bg-rr-bg2">
        <div className="max-w-5xl mx-auto">
          <div className="mb-16">
            <span className="section-tag reveal">Why Ride Raksha</span>
            <h2 className="font-display text-section text-rr-text reveal">Features Built for<br />the Road Ahead</h2>
            <p className="text-rr-text2 text-base mt-4 max-w-md reveal">
              Nine powerful capabilities that redefine on-demand vehicle service in India.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-rr-border border border-rr-border reveal">
            {FEATURES.map((f, i) => (
              <div key={i} className="feature-card group">
                <div className="w-12 h-12 border border-rr-border2 rounded flex items-center justify-center mb-6 text-2xl group-hover:border-rr-orange transition-colors">
                  {f.icon}
                </div>
                <h3 className="text-sm font-semibold mb-2 text-rr-text">{f.title}</h3>
                <p className="text-xs text-rr-text2 leading-relaxed mb-4">{f.desc}</p>
                <span className="inline-block px-2.5 py-1 bg-rr-orange/8 border border-rr-orange/20 rounded-sm text-[10px] text-rr-orange tracking-widest uppercase font-mono-rr">
                  {f.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SERVICES ──────────────────────────────────────── */}
      <section id="services" className="py-24 px-6 bg-rr-bg">
        <div className="max-w-5xl mx-auto">
          <div className="mb-16">
            <span className="section-tag reveal">Services</span>
            <h2 className="font-display text-section text-rr-text reveal">Everything Your<br />Vehicle Needs</h2>
            <p className="text-rr-text2 text-base mt-4 max-w-md reveal">
              From routine oil changes to emergency breakdowns — all at your doorstep.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 reveal">
            {SERVICES.map(s => (
              <div key={s.id} className="service-card cursor-pointer" onClick={() => handleBook(s)}>
                <span className="text-3xl mb-4 block">{s.emoji}</span>
                <div className="text-sm font-semibold mb-1">{s.name}</div>
                <div className="text-xs text-rr-orange font-mono-rr">{s.price}</div>
                <div className="text-[11px] text-rr-text3 mt-1">⏱ {s.time} · {s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── APP SECTION ───────────────────────────────────── */}
      <section className="py-24 px-6 bg-rr-bg2">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          {/* Phone mockup */}
          <div className="flex justify-center reveal">
            <div className="relative">
              <div className="absolute -inset-20 bg-rr-orange/10 rounded-full blur-3xl pointer-events-none" />
              <div className="phone-frame">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-rr-surface3 rounded-full" />
                  <div className="w-9 h-1 bg-rr-surface3 rounded-full" />
                  <div className="w-2 h-2 bg-rr-surface3 rounded-full" />
                </div>
                <div className="bg-rr-bg3 rounded-2xl overflow-hidden p-4 h-full">
                  <div className="text-[10px] text-rr-text3 font-mono-rr tracking-widest mb-3 uppercase">Mechanic En Route</div>
                  {/* Mini map */}
                  <div className="relative h-28 rounded-lg bg-rr-surface mb-3 overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,94,0,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,94,0,0.04)_1px,transparent_1px)] bg-[size:20px_20px]" />
                    <div className="absolute bottom-1/4 right-1/3 w-2.5 h-2.5 bg-rr-orange rounded-full shadow-[0_0_8px_#FF5E00]" />
                    <div className="absolute top-1/4 left-1/5 w-2.5 h-2.5 bg-rr-blue rounded-full" />
                  </div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 bg-rr-orange rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0">RK</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate">Rajan Kumar</div>
                      <div className="text-[10px] text-rr-text3">★ 4.9 · ETA 12 min</div>
                    </div>
                    <div className="text-[10px] bg-rr-orange/10 text-rr-orange px-2 py-1 rounded font-mono-rr shrink-0">12 MIN</div>
                  </div>
                  {SERVICES.slice(0, 3).map(s => (
                    <div key={s.id} className="flex items-center gap-2.5 py-2 border-b border-rr-border last:border-0">
                      <span className="text-base">{s.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-medium truncate">{s.name}</div>
                        <div className="text-[10px] text-rr-text3">{s.time}</div>
                      </div>
                      <span className="text-[11px] text-rr-orange font-mono-rr shrink-0">{s.price}</span>
                    </div>
                  ))}
                  <div className="mt-3 bg-rr-orange rounded-lg py-3 text-center text-xs font-bold text-white">BOOK NOW →</div>
                </div>
              </div>
            </div>
          </div>

          {/* Text */}
          <div className="reveal">
            <span className="section-tag">Mobile App</span>
            <h2 className="font-display text-section text-rr-text mb-6">
              Built for<br /><span className="text-rr-orange">India's</span> Roads
            </h2>
            <div className="flex flex-col gap-6">
              {[
                { icon:'🌐', title:"Works in 10+ Languages", desc:'Full UI in Hindi, Gujarati, Tamil, Telugu, Marathi, Bengali and more.' },
                { icon:'📵', title:'Offline Mode',           desc:'Book even without internet. SMS fallback ensures your request always goes through.' },
                { icon:'♿', title:'Accessible Design',      desc:'Voice commands, large tap targets, vibration alerts — designed for everyone.' },
                { icon:'🔋', title:'Battery Optimized',      desc:'Minimal background usage. Live tracking only activates when you have a booking.' },
              ].map((f, i) => (
                <div key={i} className="flex items-start gap-5">
                  <div className="w-11 h-11 shrink-0 border border-rr-border2 rounded flex items-center justify-center text-xl">{f.icon}</div>
                  <div>
                    <div className="text-sm font-semibold mb-1">{f.title}</div>
                    <div className="text-xs text-rr-text2 leading-relaxed">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── PRICING ───────────────────────────────────────── */}
      <section id="pricing" className="py-24 px-6 bg-rr-bg">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="section-tag reveal">Pricing</span>
            <h2 className="font-display text-section text-rr-text reveal">Simple, Honest Pricing</h2>
            <p className="text-rr-text2 text-base mt-4 max-w-sm mx-auto reveal">Choose the plan that fits your needs. Cancel or upgrade anytime.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {PLANS.map((p, i) => (
              <div key={i} className={`plan-card reveal ${p.featured ? 'featured' : ''}`} data-delay={i * 0.1}>
                {p.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-rr-orange text-white text-[10px] font-bold px-3 py-1 rounded-sm tracking-widest uppercase whitespace-nowrap">
                    Most Popular
                  </div>
                )}
                <div className="font-display text-2xl tracking-widest mb-2" style={{ color: p.color }}>{p.name}</div>
                <div className="mb-6">
                  {p.price
                    ? <><span className="font-display text-5xl tracking-widest">₹{p.price}</span><span className="text-xs text-rr-text3">/mo</span></>
                    : <span className="font-display text-4xl text-rr-text3 tracking-widest">FREE</span>
                  }
                </div>
                <div className="border-t border-rr-border pt-6 mb-6">
                  <ul className="space-y-3">
                    {p.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2 text-xs text-rr-text2">
                        <span className="text-rr-green">✓</span>{f}
                      </li>
                    ))}
                    {p.notFeatures.map((f, j) => (
                      <li key={j} className="flex items-center gap-2 text-xs text-rr-text3 opacity-40">
                        <span>✕</span>{f}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  className={`btn-rr w-full justify-center text-sm py-3 ${p.featured ? 'btn-rr-primary' : 'btn-rr-ghost'}`}
                  onClick={() => setShowAuth(true)}
                >
                  {p.price ? 'Get Started' : 'Start Free'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── REWARDS ───────────────────────────────────────── */}
      <section className="py-24 px-6 bg-gradient-to-b from-rr-bg2 to-rr-bg">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="reveal">
            <span className="section-tag">Gamification</span>
            <h2 className="font-display text-section text-rr-text mb-4">
              Drive Smart.<br /><span className="text-rr-orange">Earn More.</span>
            </h2>
            <p className="text-rr-text2 text-sm leading-relaxed mb-8">
              Every service, every check-in, every safe kilometre earns you points. Climb the levels, unlock badges, and get exclusive perks.
            </p>
            <div className="grid grid-cols-4 gap-3">
              {BADGES.map((b, i) => (
                <div key={i} className={`bg-rr-surface border border-rr-border rounded p-3 text-center transition-all hover:border-rr-orange ${i >= 4 ? 'opacity-40' : ''}`}>
                  <span className="text-2xl block mb-2">{b.icon}</span>
                  <div className="text-[10px] text-rr-text2 font-medium">{b.name}</div>
                  {i < 4 && <div className="text-[9px] text-rr-orange mt-1 tracking-widest">EARNED</div>}
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3 reveal">
            {REWARD_LEVELS.map((l, i) => (
              <div key={i} className={`reward-level ${i === 2 ? 'active' : ''}`}>
                <div className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-xl border-2" style={{ borderColor: l.color, background: l.bg }}>
                  {l.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold" style={{ color: i <= 2 ? 'var(--text)' : 'var(--text3)' }}>{l.name}</div>
                  <div className="text-xs text-rr-text3">{l.min.toLocaleString()}+ pts</div>
                </div>
                <div className="w-20 h-1 bg-rr-surface3 rounded overflow-hidden shrink-0">
                  <div className="h-full rounded transition-all" style={{ width: i === 0 ? '100%' : i === 1 ? '100%' : i === 2 ? '47%' : '0%', background: l.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────── */}
      <section className="py-24 px-6 bg-rr-bg">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="section-tag reveal">Testimonials</span>
            <h2 className="font-display text-section text-rr-text reveal">Trusted by<br />50,000+ Drivers</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="bg-rr-surface border border-rr-border rounded p-8 reveal hover:-translate-y-1 hover:border-rr-border2 transition-all" data-delay={i * 0.1}>
                <div className="text-rr-orange text-xs tracking-[3px] mb-4">{'★'.repeat(t.stars)}</div>
                <div className="font-display text-5xl text-rr-orange/30 leading-none mb-4">"</div>
                <p className="text-sm text-rr-text2 leading-relaxed mb-6">{t.text}</p>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-rr-orange flex items-center justify-center font-bold text-xs text-white shrink-0">{t.avatar}</div>
                  <div>
                    <div className="text-sm font-semibold">{t.author}</div>
                    <div className="text-xs text-rr-text3">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-rr-bg2 border-t border-b border-rr-border">
        <div className="max-w-xl mx-auto text-center">
          <div className="w-20 h-20 rounded-full bg-rr-orange/10 border border-rr-orange/30 flex items-center justify-center text-3xl mx-auto mb-8">🚗</div>
          <span className="section-tag reveal">Get Started</span>
          <h2 className="font-display text-section text-rr-text reveal">Your Mechanic is<br /><span className="text-rr-orange">3 Minutes Away</span></h2>
          <p className="text-rr-text2 text-sm mt-4 mb-10 reveal">Join 50,000+ vehicle owners who trust Ride Raksha for every service.</p>
          <div className="flex gap-4 justify-center flex-wrap reveal">
            {user ? (
              <button onClick={() => navigate('/dashboard')} className="btn-rr btn-rr-primary px-9 py-3.5 text-sm">Open Dashboard →</button>
            ) : (
              <>
                <button onClick={() => setShowAuth(true)} className="btn-rr btn-rr-primary px-9 py-3.5 text-sm">Start Free — No Card Needed</button>
                <button onClick={() => setShowAuth(true)} className="btn-rr btn-rr-ghost px-9 py-3.5 text-sm">Sign In</button>
              </>
            )}
          </div>
          <div className="flex justify-center gap-8 mt-10 flex-wrap">
            {['✓ No setup fees','✓ Cancel anytime','✓ 24/7 support','✓ 50K+ mechanics'].map(t => (
              <span key={t} className="text-xs text-rr-text3">{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────────────── */}
      <footer className="bg-rr-bg border-t border-rr-border pt-16 pb-8 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="nav-logo mb-4">RIDE<span>RAKSHA</span></div>
              <p className="text-xs text-rr-text3 leading-relaxed max-w-[200px]">
                India's most trusted on-demand vehicle service platform. AI-powered, verified mechanics, anywhere.
              </p>
              <div className="flex gap-3 mt-5">
                {['𝕏','in','f','▶'].map((s, i) => (
                  <a key={i} href="#" className="w-8 h-8 border border-rr-border rounded flex items-center justify-center text-xs text-rr-text3 hover:border-rr-orange hover:text-rr-orange transition-all">{s}</a>
                ))}
              </div>
            </div>
            {[
              { title:'Services',  links:['Oil Change','Tyre Service','Battery','Engine Repair','AC Repair','Emergency'] },
              { title:'Company',   links:['About Us','Careers','Blog','Press','Investors'] },
              { title:'Support',   links:['Help Center','Contact Us','Safety','Privacy Policy','Terms'] },
            ].map(col => (
              <div key={col.title}>
                <div className="text-[11px] font-semibold tracking-[2px] uppercase text-rr-text mb-5 font-mono-rr">{col.title}</div>
                <ul className="space-y-3">
                  {col.links.map(l => (
                    <li key={l}><a href="#" className="text-xs text-rr-text3 hover:text-rr-orange transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-rr-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-rr-text3">© 2026 Ride Raksha Pvt. Ltd. All rights reserved.</p>
            <p className="text-xs text-rr-text3">Made with <span className="text-rr-orange">♥</span> in India 🇮🇳</p>
          </div>
        </div>
      </footer>
    </>
  );
}
