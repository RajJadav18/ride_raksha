import { useState } from 'react';
import { useAuth }  from '../context/AuthContext.jsx';
import { bookingAPI } from '../utils/api.js';
import { MECHANICS } from '../utils/constants.js';
import toast from 'react-hot-toast';

const STEPS = ['Location', 'Mechanic', 'Confirm', 'Track'];

export default function BookingModal({ service, onClose }) {
  const { user } = useAuth();
  const [step,     setStep]     = useState(0);
  const [address,  setAddress]  = useState('');
  const [note,     setNote]     = useState('');
  const [selected, setSelected] = useState(null);
  const [booking,  setBooking]  = useState(null);
  const [loading,  setLoading]  = useState(false);

  const confirm = async () => {
    setLoading(true);
    try {
      // In real app: await bookingAPI.create({...})
      await new Promise(r => setTimeout(r, 900));
      setBooking({ id: 'BK' + Date.now(), mechanic: selected });
      setStep(3);
      toast.success(`${selected.name} is on the way! 🔧`);
    } catch {
      toast.error('Booking failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 480 }}>
        <button className="absolute top-4 right-5 text-rr-text3 hover:text-rr-text text-xl" onClick={onClose}>✕</button>

        {/* Header */}
        <div className="font-display text-2xl tracking-widest mb-1">BOOK SERVICE</div>
        <p className="text-xs text-rr-text3 mb-6">{service.emoji} {service.name} · {service.price}</p>

        {/* Step Indicators */}
        <div className="flex border-b border-rr-border mb-8">
          {STEPS.map((s, i) => (
            <div key={i} className={`booking-step flex-1 text-center pb-3 ${i < step ? 'done' : ''} ${i === step ? 'active' : ''}`}>
              <div className="booking-step-circle">{i < step ? '✓' : i + 1}</div>
              <div className="step-label text-[10px] tracking-wide uppercase">{s}</div>
            </div>
          ))}
        </div>

        {/* ── Step 0: Location ───────────────────────────────── */}
        {step === 0 && (
          <div className="flex flex-col gap-5">
            <div>
              <label className="form-label">Service Location</label>
              <input
                className="form-input"
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="Enter your address or use GPS 📍"
              />
            </div>
            <div>
              <label className="form-label">Issue Description (optional)</label>
              <textarea
                className="form-input resize-y"
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={3}
                placeholder="Describe the issue in detail..."
              />
            </div>
            {/* Quick location chips */}
            <div className="flex gap-2 flex-wrap">
              {['📍 Use Current Location','🏠 Home','🏢 Office'].map(l => (
                <button key={l}
                  className="px-3 py-1.5 text-xs border border-rr-border rounded text-rr-text3 hover:border-rr-orange hover:text-rr-orange transition-all"
                  onClick={() => setAddress(l.replace(/^[^\s]+ /, ''))}
                >{l}</button>
              ))}
            </div>
            <button
              className="btn-rr btn-rr-primary w-full justify-center py-3 text-sm mt-2"
              disabled={!address}
              onClick={() => setStep(1)}
            >Find Mechanics →</button>
          </div>
        )}

        {/* ── Step 1: Choose Mechanic ────────────────────────── */}
        {step === 1 && (
          <div>
            <p className="text-xs text-rr-text3 mb-4">🤖 AI matched {MECHANICS.length} verified mechanics near you</p>
            <div className="flex flex-col gap-3 max-h-72 overflow-y-auto scrollbar-none">
              {MECHANICS.map(m => (
                <div
                  key={m.id}
                  onClick={() => setSelected(m)}
                  className={`flex items-center gap-4 p-4 rounded border cursor-pointer transition-all ${
                    selected?.id === m.id
                      ? 'border-rr-orange bg-rr-surface2'
                      : 'border-rr-border bg-rr-surface hover:border-rr-border2'
                  }`}
                >
                  <div className="w-11 h-11 rounded-full bg-rr-surface3 flex items-center justify-center font-bold text-sm border border-rr-border2 text-rr-text shrink-0">
                    {m.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold flex items-center gap-2">
                      {m.name}
                      {m.verified && <span className="text-rr-green text-xs">✓</span>}
                      {m.badge && <span className="text-[10px] text-rr-orange bg-rr-orange/10 px-1.5 py-0.5 rounded">{m.badge}</span>}
                    </div>
                    <div className="text-xs text-rr-text3">{m.spec} · {m.price}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm text-rr-orange font-bold">★ {m.rating}</div>
                    <div className="text-[11px] text-rr-text3">ETA {m.eta}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button className="btn-rr btn-rr-ghost flex-1 justify-center text-sm" onClick={() => setStep(0)}>← Back</button>
              <button className="btn-rr btn-rr-primary flex-[2] justify-center text-sm" disabled={!selected} onClick={() => setStep(2)}>Continue →</button>
            </div>
          </div>
        )}

        {/* ── Step 2: Confirm ────────────────────────────────── */}
        {step === 2 && selected && (
          <div>
            <div className="bg-rr-surface border border-rr-border rounded p-5 mb-5">
              <p className="text-[11px] tracking-widest uppercase text-rr-text3 font-mono-rr mb-4">BOOKING SUMMARY</p>
              {[
                ['Service',        `${service.emoji} ${service.name}`],
                ['Mechanic',       `${selected.name} ★${selected.rating}`],
                ['ETA',            selected.eta],
                ['Location',       address],
                ['Estimated Cost', service.price],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm py-2 border-b border-rr-border last:border-0">
                  <span className="text-rr-text3">{k}</span>
                  <span className={`font-medium ${k === 'Estimated Cost' ? 'text-rr-orange' : 'text-rr-text'}`}>{v}</span>
                </div>
              ))}
            </div>

            {/* Payment method */}
            <div className="mb-5">
              <label className="form-label">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {[['💳','Card'],['📱','UPI'],['💵','Cash']].map(([icon, label]) => (
                  <button key={label} className="py-2.5 text-xs border border-rr-border rounded text-rr-text2 hover:border-rr-orange hover:text-rr-orange transition-all">
                    {icon} {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button className="btn-rr btn-rr-ghost flex-1 justify-center text-sm" onClick={() => setStep(1)}>← Back</button>
              <button
                className="btn-rr btn-rr-primary flex-[2] justify-center text-sm"
                onClick={confirm}
                disabled={loading}
              >{loading ? '⟳ Booking...' : 'Confirm Booking ✓'}</button>
            </div>
          </div>
        )}

        {/* ── Step 3: Live Tracking ──────────────────────────── */}
        {step === 3 && (
          <div>
            {/* Map */}
            <div className="track-map mb-4">
              <div className="track-map-grid" />
              <div className="absolute top-1/2 left-0 right-0 h-px bg-white/5" />
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/5" />
              <div className="track-user-dot"><div className="track-pulse" /></div>
              <div className="track-mechanic-dot" />
              <div className="absolute bottom-2 right-2 text-[10px] text-rr-text3 font-mono-rr">📍 LIVE</div>
              <div className="absolute top-2 left-2 flex items-center gap-1.5 text-[10px] text-rr-orange font-mono-rr">
                <span className="w-1.5 h-1.5 bg-rr-orange rounded-full animate-pulse inline-block" />ACTIVE
              </div>
            </div>

            {/* Mechanic Status */}
            <div className="flex items-center gap-3 p-3 bg-rr-surface border border-rr-border rounded mb-3">
              <span className="text-xl">🏍️</span>
              <div className="flex-1">
                <div className="text-sm font-semibold">{selected?.name}</div>
                <div className="text-xs text-rr-text3">En route to your location</div>
              </div>
              <div className="bg-rr-orange/10 text-rr-orange text-xs font-bold px-3 py-1.5 rounded font-mono-rr">
                {selected?.eta}
              </div>
            </div>

            {/* Progress */}
            <div className="flex flex-col gap-2 mb-4">
              {['Booking Confirmed ✓','Mechanic Assigned ✓','En Route...','Arrived','Service Complete'].map((s, i) => (
                <div key={i} className={`flex items-center gap-3 text-xs ${i <= 2 ? 'text-rr-text' : 'text-rr-text3'}`}>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] shrink-0 ${i <= 2 ? 'bg-rr-orange text-white' : 'border border-rr-border'}`}>
                    {i <= 1 ? '✓' : i === 2 ? '◉' : '○'}
                  </div>
                  {s}
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="grid grid-cols-3 gap-2">
              {[['💬','Chat'],['📞','Call'],['🚨','SOS']].map(([icon, label]) => (
                <button key={label}
                  className="py-2.5 text-xs border border-rr-border rounded text-rr-text2 hover:border-rr-orange hover:text-rr-orange transition-all"
                  onClick={() => toast(`Opening ${label}...`)}
                >{icon} {label}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
