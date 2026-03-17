import { useState } from 'react';
import { MECHANICS } from '../utils/constants.js';
import AuthModal     from '../components/AuthModal.jsx';
import { useAuth }   from '../context/AuthContext.jsx';

export default function MechanicPage() {
  const { user } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [filter,   setFilter]   = useState('all');

  const filters = ['all','engine','tyres','electrical','ac','emergency'];

  return (
    <>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}

      <div className="min-h-screen bg-rr-bg pt-28 px-6 pb-16">
        <div className="max-w-5xl mx-auto">
          <div className="mb-10">
            <span className="section-tag">Find Mechanics</span>
            <h1 className="font-display text-section text-rr-text mb-3">Verified Mechanics<br />Near You</h1>
            <p className="text-rr-text2 text-sm max-w-md">AI-matched, background-checked, and rated by thousands of customers.</p>
          </div>

          {/* Filter pills */}
          <div className="flex gap-2 flex-wrap mb-8">
            {filters.map(f => (
              <button key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 text-xs rounded-pill border transition-all capitalize tracking-wide ${
                  filter === f
                    ? 'bg-rr-orange border-rr-orange text-white'
                    : 'border-rr-border text-rr-text3 hover:border-rr-border2'
                }`}
              >{f}</button>
            ))}
          </div>

          {/* Mechanics grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {MECHANICS.map(m => (
              <div key={m.id} className="bg-rr-surface border border-rr-border rounded p-6 hover:border-rr-border2 hover:-translate-y-1 transition-all">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 rounded-full bg-rr-surface3 flex items-center justify-center font-bold text-lg border-2 border-rr-border2 shrink-0">{m.avatar}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-sm">{m.name}</span>
                      {m.verified && <span className="text-rr-green text-xs">✓ Verified</span>}
                      {m.badge && <span className="text-[10px] text-rr-orange bg-rr-orange/10 px-2 py-0.5 rounded">{m.badge}</span>}
                    </div>
                    <div className="text-xs text-rr-text3 mb-1">{m.spec}</div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-rr-orange font-bold">★ {m.rating}</span>
                      <span className="text-rr-text3">({m.reviews} reviews)</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-5">
                  {[['ETA', m.eta], ['Rate', m.price], ['Jobs', '300+']].map(([k, v]) => (
                    <div key={k} className="bg-rr-surface2 rounded p-2.5 text-center">
                      <div className="text-xs font-semibold text-rr-text">{v}</div>
                      <div className="text-[10px] text-rr-text3">{k}</div>
                    </div>
                  ))}
                </div>

                <button
                  className="btn-rr btn-rr-primary w-full justify-center text-xs py-2.5"
                  onClick={() => user ? null : setShowAuth(true)}
                >
                  Book {m.name.split(' ')[0]} →
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
