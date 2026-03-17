import { useState }   from 'react';
import { Routes, Route, useNavigate, NavLink } from 'react-router-dom';
import { useAuth }     from '../context/AuthContext.jsx';
import BookingModal    from '../components/BookingModal.jsx';
import { SERVICES, REWARD_LEVELS, BADGES, DEMO_USER } from '../utils/constants.js';
import toast from 'react-hot-toast';

/* ── Sidebar ─────────────────────────────────────────────────── */
function Sidebar({ onLogout }) {
  const { user } = useAuth();
  const u = user || DEMO_USER;
  const navigate = useNavigate();

  const items = [
    { icon:'◈',  label:'Overview',     path:'/dashboard'          },
    { icon:'📋', label:'Bookings',     path:'/dashboard/bookings', badge: 1 },
    { icon:'🚗', label:'My Vehicles',  path:'/dashboard/vehicles' },
    { icon:'🏆', label:'Rewards',      path:'/dashboard/rewards'  },
    { icon:'🛠️', label:'Book Service', path:'/dashboard/services' },
    { icon:'⚙️', label:'Settings',     path:'/dashboard/settings' },
  ];

  return (
    <aside className="dash-sidebar flex flex-col">
      {/* User card */}
      <div className="flex items-center gap-3 pb-6 mb-6 border-b border-rr-border">
        <div className="w-10 h-10 rounded-full bg-rr-orange flex items-center justify-center font-bold text-sm text-white shrink-0">
          {u.avatar || u.name?.slice(0,2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">{u.name}</div>
          <div className="text-[11px] text-rr-orange capitalize">{u.subscription?.plan || 'Free'} Plan</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        <div className="text-[10px] tracking-[2px] uppercase text-rr-text3 font-mono-rr px-3 mb-2">Navigation</div>
        {items.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/dashboard'}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? 'active' : ''}`
            }
          >
            <span className="text-lg w-6 text-center shrink-0">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge > 0 && (
              <span className="ml-auto bg-rr-orange text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{item.badge}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 pt-4 border-t border-rr-border">
        <button className="sidebar-item w-full text-left" onClick={onLogout}>
          <span className="text-lg w-6 text-center">↪</span>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

/* ── Overview Tab ────────────────────────────────────────────── */
function Overview({ onBook }) {
  const { user }  = useAuth();
  const u         = user || DEMO_USER;
  const bookings  = u.bookings || DEMO_BOOKINGS;

  return (
    <div>
      <div className="mb-10">
        <h2 className="font-display text-4xl tracking-widest mb-1">Good morning, {u.name?.split(' ')[0]} 👋</h2>
        <p className="text-sm text-rr-text2">Here's your Ride Raksha overview for today</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {[
          { label:'Total Bookings', val: u.totalBookings || 14,   change:'+2 this month', up: true  },
          { label:'Amount Spent',   val:`₹${(u.totalSpent||18600).toLocaleString('en-IN')}`, change:'Lifetime', up: false },
          { label:'Reward Points',  val:(u.rewards?.points||2840).toLocaleString(), change:`${u.rewards?.level||'Gold'} Level`, up: true  },
          { label:'Vehicles',       val: u.vehicles?.length || 2, change:'Registered',  up: false },
        ].map((c, i) => (
          <div key={i} className="bg-rr-surface border border-rr-border rounded p-6">
            <div className="text-[11px] text-rr-text3 tracking-widest uppercase font-mono-rr mb-2">{c.label}</div>
            <div className={`font-display text-4xl tracking-wider leading-none ${c.up ? 'text-rr-orange' : 'text-rr-text'}`}>{c.val}</div>
            <div className={`text-xs mt-1 ${c.up ? 'text-rr-green' : 'text-rr-text3'}`}>{c.change}</div>
          </div>
        ))}
      </div>

      {/* Recent + Vehicles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Recent Bookings */}
        <div className="bg-rr-surface border border-rr-border rounded p-6">
          <div className="text-[11px] tracking-widest uppercase text-rr-text2 font-mono-rr mb-5">Recent Bookings</div>
          {bookings.map((b, i) => (
            <div key={i} className="flex items-center gap-4 py-3 border-b border-rr-border last:border-0">
              <div className="w-10 h-10 bg-rr-surface2 rounded flex items-center justify-center text-lg shrink-0">{b.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{b.service}</div>
                <div className="text-xs text-rr-text3">{b.mechanic} · {b.date}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-semibold text-rr-orange mb-1">{b.cost}</div>
                <span className={`text-[10px] px-2 py-0.5 rounded font-semibold uppercase tracking-wide ${
                  b.status==='completed' ? 'bg-rr-green/10 text-rr-green'
                  : b.status==='pending' ? 'bg-rr-orange/10 text-rr-orange'
                  : 'bg-rr-blue/10 text-rr-blue'
                }`}>{b.status}</span>
              </div>
            </div>
          ))}
        </div>

        {/* My Vehicles */}
        <div className="bg-rr-surface border border-rr-border rounded p-6">
          <div className="text-[11px] tracking-widest uppercase text-rr-text2 font-mono-rr mb-5">My Vehicles</div>
          {(u.vehicles || []).map((v, i) => (
            <div key={i} className="flex items-center gap-4 p-4 bg-rr-surface2 border border-rr-border rounded mb-3 hover:border-rr-border2 transition-all">
              <span className="text-2xl">{v.icon || '🚗'}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{v.make} {v.model}</div>
                <div className="text-xs text-rr-text3 font-mono-rr">{v.licensePlate}</div>
              </div>
              {v.isDefault && <span className="text-[10px] text-rr-orange bg-rr-orange/10 px-2 py-0.5 rounded tracking-wide">DEFAULT</span>}
            </div>
          ))}
          <button className="w-full text-center text-xs border border-dashed border-rr-border rounded py-3 text-rr-text3 hover:border-rr-orange hover:text-rr-orange transition-all mt-1"
            onClick={() => toast('Add vehicle coming soon')}>
            + Add Vehicle
          </button>
        </div>
      </div>

      {/* Quick Book */}
      <div className="bg-rr-surface border border-rr-orange/20 rounded p-6">
        <div className="text-[11px] tracking-widest uppercase text-rr-text2 font-mono-rr mb-4">⚡ Quick Book</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SERVICES.slice(0, 4).map(s => (
            <button key={s.id}
              className="bg-rr-surface2 border border-rr-border rounded p-4 text-center hover:border-rr-orange hover:bg-rr-surface3 transition-all"
              onClick={() => onBook(s)}
            >
              <span className="text-2xl block mb-2">{s.emoji}</span>
              <span className="text-xs font-medium">{s.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Services Tab ────────────────────────────────────────────── */
function ServicesTab({ onBook }) {
  return (
    <div>
      <div className="mb-8">
        <h2 className="font-display text-4xl tracking-widest mb-1">Book a Service 🔧</h2>
        <p className="text-sm text-rr-text2">AI matches the best mechanic near you instantly.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {SERVICES.map(s => (
          <div key={s.id} className="service-card" onClick={() => onBook(s)}>
            <span className="text-3xl mb-4 block">{s.emoji}</span>
            <div className="text-sm font-semibold mb-1">{s.name}</div>
            <div className="text-xs text-rr-orange font-mono-rr">{s.price}</div>
            <div className="text-[11px] text-rr-text3 mt-1">⏱ {s.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Rewards Tab ─────────────────────────────────────────────── */
function RewardsTab() {
  const { user } = useAuth();
  const u = user || DEMO_USER;

  return (
    <div>
      <div className="mb-8">
        <h2 className="font-display text-4xl tracking-widest mb-1">Rewards & Badges 🏆</h2>
        <p className="text-sm text-rr-text2">Earn points for every service. Unlock exclusive perks.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Points */}
        <div className="bg-rr-surface border border-rr-border rounded p-8 text-center">
          <div className="font-display text-7xl text-rr-orange tracking-widest leading-none mb-2">
            {(u.rewards?.points || 2840).toLocaleString()}
          </div>
          <div className="text-[11px] text-rr-text3 tracking-widest uppercase font-mono-rr mb-6">Reward Points</div>
          <div className="h-1.5 bg-rr-surface3 rounded overflow-hidden mb-2">
            <div className="h-full bg-gradient-to-r from-rr-orange to-amber-400 rounded" style={{ width: '47%' }} />
          </div>
          <div className="flex justify-between text-[11px] text-rr-text3">
            <span>{u.rewards?.level || 'Gold'}</span>
            <span>{u.rewards?.points || 2840} / 6,000</span>
            <span>Platinum</span>
          </div>
        </div>

        {/* Levels */}
        <div className="bg-rr-surface border border-rr-border rounded p-6 flex flex-col gap-3">
          {REWARD_LEVELS.map((l, i) => (
            <div key={i} className={`reward-level ${l.name === (u.rewards?.level || 'Gold') ? 'active' : ''}`}>
              <div className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-lg border-2" style={{ borderColor: l.color, background: l.bg }}>{l.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold" style={{ color: i <= 2 ? '#f0ede8' : '#5a5750' }}>{l.name}</div>
                <div className="text-xs text-rr-text3">{l.min.toLocaleString()}+ pts</div>
              </div>
              <div className="w-16 h-1 bg-rr-surface3 rounded overflow-hidden shrink-0">
                <div className="h-full rounded" style={{
                  width:  i === 0 ? '100%' : i === 1 ? '100%' : i === 2 ? '47%' : '0%',
                  background: l.color,
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Badges */}
      <div className="bg-rr-surface border border-rr-border rounded p-6">
        <div className="text-[11px] tracking-widest uppercase text-rr-text2 font-mono-rr mb-5">Earned Badges</div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {BADGES.map((b, i) => (
            <div key={i} className={`bg-rr-surface2 border border-rr-border rounded p-3 text-center transition-all hover:border-rr-orange ${i >= 4 ? 'opacity-40' : ''}`}>
              <span className="text-2xl block mb-2">{b.icon}</span>
              <div className="text-[10px] text-rr-text2">{b.name}</div>
              {i < 4 && <div className="text-[9px] text-rr-orange mt-1">EARNED</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Settings Tab ────────────────────────────────────────────── */
function SettingsTab({ onLogout }) {
  const { user, updateUser } = useAuth();
  const u = user || DEMO_USER;

  return (
    <div>
      <div className="mb-8">
        <h2 className="font-display text-4xl tracking-widest mb-1">Settings ⚙️</h2>
        <p className="text-sm text-rr-text2">Manage your account preferences.</p>
      </div>

      <div className="bg-rr-surface border border-rr-border rounded p-6 mb-5">
        <div className="text-[11px] tracking-widest uppercase text-rr-text2 font-mono-rr mb-5">Profile</div>
        <div className="flex items-center gap-5 mb-6">
          <div className="w-16 h-16 rounded-full bg-rr-orange flex items-center justify-center font-bold text-xl text-white">{u.avatar || u.name?.slice(0,2).toUpperCase()}</div>
          <div>
            <div className="font-semibold mb-1">{u.name}</div>
            <div className="text-xs text-rr-text3">{u.phone || u.email}</div>
          </div>
        </div>
        {[['Name', u.name], ['Phone', u.phone || '—'], ['Email', u.email || '—'], ['Plan', u.subscription?.plan || 'Free']].map(([k, v]) => (
          <div key={k} className="flex justify-between py-3 border-b border-rr-border last:border-0 text-sm">
            <span className="text-rr-text3">{k}</span>
            <span className="font-medium capitalize">{v}</span>
          </div>
        ))}
        <button className="btn-rr btn-rr-primary w-full justify-center text-sm mt-6" onClick={() => toast('Profile edit coming soon')}>
          Edit Profile
        </button>
      </div>

      <div className="bg-rr-surface border border-rr-border rounded p-6">
        <div className="text-[11px] tracking-widest uppercase text-rr-text2 font-mono-rr mb-5">Notifications</div>
        {['Push Notifications','Email Alerts','SMS Reminders','Promo Offers'].map((s, i) => (
          <div key={i} className="flex items-center justify-between py-3 border-b border-rr-border last:border-0">
            <span className="text-sm text-rr-text2">{s}</span>
            <div className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${i < 3 ? 'bg-rr-orange' : 'bg-rr-surface3'}`}>
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${i < 3 ? 'left-5' : 'left-0.5'}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-rr-surface border border-rr-red/30 rounded p-6 mt-5">
        <div className="text-[11px] tracking-widest uppercase text-rr-red font-mono-rr mb-4">Danger Zone</div>
        <button className="btn-rr btn-rr-ghost w-full justify-center text-sm text-rr-red border-rr-red/30 hover:border-rr-red" onClick={onLogout}>
          Sign Out of Account
        </button>
      </div>
    </div>
  );
}

/* ── Demo data ───────────────────────────────────────────────── */
const DEMO_BOOKINGS = [
  { icon:'🔧', service:'Oil Change',   mechanic:'Rajan Kumar',  date:'12 Mar 2026', status:'completed', cost:'₹850'   },
  { icon:'🔩', service:'Tyre Service', mechanic:'Suresh Patel', date:'08 Mar 2026', status:'completed', cost:'₹1,200' },
  { icon:'⚡', service:'Battery Check',mechanic:'Vijay Singh',  date:'14 Mar 2026', status:'pending',   cost:'₹600'   },
];

/* ── DashboardPage ───────────────────────────────────────────── */
export default function DashboardPage() {
  const { logout }    = useAuth();
  const [bookService, setBookService] = useState(null);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <>
      {bookService && <BookingModal service={bookService} onClose={() => setBookService(null)} />}

      {/* Dash Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-[1000] bg-rr-bg2/95 backdrop-blur-xl border-b border-rr-border px-6 py-3 flex items-center justify-between">
        <div className="nav-logo text-xl">RIDE<span>RAKSHA</span></div>
        <div className="flex items-center gap-3">
          <button className="btn-rr btn-rr-ghost text-xs" onClick={() => navigate('/')}>← Home</button>
          <button className="btn-rr btn-rr-primary text-xs" onClick={() => setBookService(SERVICES[0])}>⚡ Book Now</button>
        </div>
      </nav>

      <div className="flex min-h-screen pt-[57px]">
        <Sidebar onLogout={handleLogout} />
        <main className="flex-1 p-10 overflow-y-auto">
          <Routes>
            <Route index              element={<Overview  onBook={setBookService} />} />
            <Route path="bookings"    element={<BookingsTab />} />
            <Route path="vehicles"    element={<VehiclesTab />} />
            <Route path="rewards"     element={<RewardsTab  />} />
            <Route path="services"    element={<ServicesTab onBook={setBookService} />} />
            <Route path="settings"    element={<SettingsTab onLogout={handleLogout} />} />
          </Routes>
        </main>
      </div>
    </>
  );
}

/* ── Bookings Tab ────────────────────────────────────────────── */
function BookingsTab() {
  return (
    <div>
      <div className="mb-8">
        <h2 className="font-display text-4xl tracking-widest mb-1">All Bookings 📋</h2>
        <p className="text-sm text-rr-text2">Your complete service history and upcoming appointments.</p>
      </div>
      <div className="bg-rr-surface border border-rr-border rounded p-6">
        {DEMO_BOOKINGS.map((b, i) => (
          <div key={i} className="flex items-center gap-5 py-4 border-b border-rr-border last:border-0">
            <div className="w-12 h-12 bg-rr-surface2 rounded flex items-center justify-center text-2xl shrink-0">{b.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm">{b.service}</div>
              <div className="text-xs text-rr-text3">{b.mechanic} · {b.date} · #BK00{i+1}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-base font-semibold text-rr-orange mb-1">{b.cost}</div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-semibold uppercase tracking-wide ${
                b.status==='completed' ? 'bg-rr-green/10 text-rr-green' : 'bg-rr-orange/10 text-rr-orange'
              }`}>{b.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Vehicles Tab ────────────────────────────────────────────── */
function VehiclesTab() {
  const { user } = useAuth();
  const u = user || DEMO_USER;
  return (
    <div>
      <div className="mb-8">
        <h2 className="font-display text-4xl tracking-widest mb-1">My Vehicles 🚗</h2>
        <p className="text-sm text-rr-text2">Manage your registered vehicles.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        {(u.vehicles || []).map((v, i) => (
          <div key={i} className="bg-rr-surface border border-rr-border rounded p-6 hover:border-rr-border2 transition-all">
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">{v.icon || '🚗'}</span>
              {v.isDefault && <span className="text-[10px] text-rr-orange bg-rr-orange/10 px-2 py-0.5 rounded tracking-wide font-semibold">DEFAULT</span>}
            </div>
            <div className="font-semibold mb-1">{v.make} {v.model} ({v.year})</div>
            <div className="text-xs text-rr-text3 font-mono-rr mb-3">{v.licensePlate}</div>
            {[['Fuel', v.fuelType || 'Petrol'], ['Type', v.type]].map(([k, val]) => (
              <div key={k} className="flex justify-between text-xs py-1.5 border-t border-rr-border">
                <span className="text-rr-text3 capitalize">{k}</span>
                <span className="capitalize">{val}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <button className="w-full py-4 border border-dashed border-rr-border rounded text-rr-text3 hover:border-rr-orange hover:text-rr-orange transition-all text-sm"
        onClick={() => toast('Add vehicle coming soon')}>
        + Add New Vehicle
      </button>
    </div>
  );
}
