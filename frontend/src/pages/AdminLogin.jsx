import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const { login, isAuthed } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (isAuthed) return <Navigate to="/admin" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="blueprint-grid flex min-h-screen items-center justify-center bg-charcoal px-5">
      <form onSubmit={onSubmit} className="w-full max-w-sm bg-concrete p-8">
        <LockKeyhole size={30} className="text-amber-dark" aria-hidden="true" />
        <h1 className="mt-3 text-4xl">Admin sign in</h1>
        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="password" className="label">Password</label>
            <input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
          </div>
        </div>
        {error && <p className="mt-4 border-l-4 border-red-700 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary mt-6 w-full">{busy ? 'Signing in...' : 'Sign in'}</button>
        <Link to="/" className="mt-4 block text-center text-sm text-steel hover:underline">Back to website</Link>
      </form>
    </div>
  );
}
