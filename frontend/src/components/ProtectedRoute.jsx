import { Navigate } from 'react-router-dom';
import { useAuth }  from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { user, isHydrated } = useAuth();

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-rr-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="font-display text-4xl text-rr-orange tracking-widest">RIDE<span className="text-rr-text">RAKSHA</span></div>
          <div className="w-32 h-0.5 bg-rr-surface3 rounded overflow-hidden">
            <div className="h-full bg-rr-orange rounded animate-pulse w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/" replace />;
  return children;
}
