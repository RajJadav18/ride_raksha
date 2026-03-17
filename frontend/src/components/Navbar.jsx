import { useState, useEffect } from 'react';
import { Link, useNavigate }   from 'react-router-dom';
import { useAuth }             from '../context/AuthContext.jsx';
import AuthModal               from './AuthModal.jsx';

export default function Navbar() {
  const { user, logout }     = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}

      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        {/* Logo */}
        <Link to="/" className="nav-logo">
          RIDE<span>RAKSHA</span>
        </Link>

        {/* Desktop Links */}
        <div className="nav-links-desktop hidden md:flex items-center gap-8">
          {[['#how','How It Works'],['#features','Features'],['#services','Services'],['#pricing','Pricing']].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="text-xs font-medium tracking-widest uppercase text-rr-text2 hover:text-rr-text transition-colors"
            >
              {label}
            </a>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <button
                onClick={() => navigate('/dashboard')}
                className="btn-rr btn-rr-ghost text-xs tracking-wide"
              >
                Dashboard
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="btn-rr btn-rr-primary text-xs"
              >
                ⚡ Book Now
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setShowAuth(true)}
                className="btn-rr btn-rr-ghost text-xs tracking-wide hidden sm:flex"
              >
                Sign In
              </button>
              <button
                onClick={() => setShowAuth(true)}
                className="btn-rr btn-rr-primary text-xs"
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </nav>
    </>
  );
}
