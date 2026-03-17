import { useState }     from 'react';
import { useAuth }      from '../context/AuthContext.jsx';

export default function AuthModal({ onClose }) {
  const { login, register, isLoading } = useAuth();
  const [tab,    setTab]    = useState('login');
  const [form,   setForm]   = useState({ name:'', phone:'', email:'', password:'', confirm:'' });
  const [errors, setErrors] = useState({});
  const [success,setSuccess]= useState('');

  const set = (field, val) => setForm(f => ({ ...f, [field]: val }));

  const validate = () => {
    const e = {};
    if (tab === 'register' && !form.name.trim())           e.name     = 'Name is required';
    if (!form.phone && !form.email)                        e.phone    = 'Phone or email required';
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone))   e.phone    = 'Enter valid 10-digit phone';
    if (!form.password || form.password.length < 6)        e.password = 'Minimum 6 characters';
    if (tab === 'register' && form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    const fn     = tab === 'login' ? login : register;
    const result = await fn(form);
    if (!result.success) {
      setErrors({ password: result.message });
    } else {
      setSuccess(tab === 'login' ? 'Welcome back!' : 'Account created!');
      setTimeout(onClose, 800);
    }
  };

  const input = (field, placeholder, type = 'text') => (
    <input
      className="form-input"
      type={type}
      value={form[field]}
      placeholder={placeholder}
      onChange={e => set(field, e.target.value)}
      onKeyDown={e => e.key === 'Enter' && handleSubmit()}
    />
  );

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <button
          className="absolute top-4 right-5 text-rr-text3 hover:text-rr-text text-xl leading-none"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="font-display text-3xl tracking-widest text-rr-orange mb-1">
          RIDE<span className="text-rr-text">RAKSHA</span>
        </div>
        <p className="text-xs text-rr-text3 mb-8">Your trusted mechanic, wherever you are.</p>

        {/* Tabs */}
        <div className="flex border-b border-rr-border mb-8">
          {['login','register'].map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setErrors({}); setSuccess(''); }}
              className={`flex-1 py-2.5 text-xs font-medium tracking-wide border-b-2 -mb-px transition-all ${
                tab === t ? 'text-rr-orange border-rr-orange' : 'text-rr-text3 border-transparent'
              }`}
            >
              {t === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          ))}
        </div>

        {success && (
          <div className="mb-5 p-3 bg-rr-green/10 border border-rr-green/20 rounded text-xs text-rr-green">
            {success}
          </div>
        )}

        {/* Fields */}
        {tab === 'register' && (
          <div className="mb-5">
            <label className="form-label">Full Name</label>
            {input('name', 'Arjun Mehta')}
            {errors.name && <p className="text-xs text-rr-red mt-1">{errors.name}</p>}
          </div>
        )}

        <div className={`${tab === 'register' ? 'grid grid-cols-2 gap-4' : ''} mb-5`}>
          <div>
            <label className="form-label">Phone Number</label>
            {input('phone', '9876543210', 'tel')}
            {errors.phone && <p className="text-xs text-rr-red mt-1">{errors.phone}</p>}
          </div>
          {tab === 'register' && (
            <div>
              <label className="form-label">Email (optional)</label>
              {input('email', 'arjun@email.com', 'email')}
            </div>
          )}
        </div>

        <div className={`${tab === 'register' ? 'grid grid-cols-2 gap-4' : ''} mb-6`}>
          <div>
            <label className="form-label">Password</label>
            {input('password', '••••••••', 'password')}
            {errors.password && <p className="text-xs text-rr-red mt-1">{errors.password}</p>}
          </div>
          {tab === 'register' && (
            <div>
              <label className="form-label">Confirm Password</label>
              {input('confirm', '••••••••', 'password')}
              {errors.confirm && <p className="text-xs text-rr-red mt-1">{errors.confirm}</p>}
            </div>
          )}
        </div>

        <button
          className="btn-rr btn-rr-primary w-full justify-center text-sm py-3"
          onClick={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? '⟳ Please wait...' : tab === 'login' ? 'Sign In →' : 'Create Account →'}
        </button>

        <div className="relative text-center text-rr-text3 text-xs my-5">
          <span className="relative z-10 bg-rr-bg2 px-3">or continue with</span>
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-rr-border" />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {['🔵 Google','📱 Phone OTP'].map(s => (
            <button
              key={s}
              className="btn-rr btn-rr-ghost w-full justify-center text-xs"
            >
              {s}
            </button>
          ))}
        </div>

        {tab === 'login' && (
          <p className="text-center text-xs text-rr-text3 mt-5">
            Demo:{' '}
            <span className="font-mono-rr text-rr-orange">9876543210 / demo1234</span>
          </p>
        )}
      </div>
    </div>
  );
}
