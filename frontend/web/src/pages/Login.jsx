import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import api from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  const navigate = useNavigate();
  const { login: shopLogin } = useShop();

  const validateEmail = () => {
    if (!email) return 'Email requis';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Format email invalide';
    return '';
  };

  const validatePassword = () => {
    if (!password) return 'Mot de passe requis';
    if (password.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const emailError = validateEmail();
    const passwordError = validatePassword();
    
    if (emailError || passwordError) {
      setError(emailError || passwordError);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data } = await api.post('/auth/login', { email: email.trim(), password });

      if (data.token && data.user) {
        shopLogin(data.user, data.token, remember);
      }

      setSuccess(true);

      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (error) {
      console.error('❌ Erreur de connexion:', error);
      setError(error.response?.data?.message || 'Erreur lors de la connexion. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-950 via-slate-900 to-gray-900">
      <div className="w-full max-w-md relative z-10">
        <div className="bg-slate-900/95 backdrop-blur-2xl border border-blue-500/20 rounded-2xl p-8 relative overflow-hidden">
          {error && (
            <div id="login-error" role="alert" className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl animate-fade-in">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div>
                  <p className="text-red-400 font-medium">Erreur de connexion</p>
                  <p className="text-red-400/80 text-sm mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {success ? (
            <div className="text-center py-10 animate-fade-in">
              <div className="relative w-20 h-20 mx-auto mb-5 flex items-center justify-center">
                <div className="absolute inset-0">
                  {[0, 0.2, 0.4].map((delay, i) => (
                    <div
                      key={i}
                      className="absolute border-2 border-emerald-500 rounded-full animate-ping"
                      style={{
                        width: `${60 + i * 10}px`,
                        height: `${60 + i * 10}px`,
                        top: `${10 - i * 5}px`,
                        left: `${10 - i * 5}px`,
                        animationDelay: `${delay}s`,
                      }}
                    />
                  ))}
                </div>
                <svg className="w-12 h-12 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Connexion réussie !</h3>
              <p className="text-slate-400">Redirection vers l'accueil...</p>
            </div>
          ) : (
            <>
              <div className="text-center mb-8">
                <div className="relative w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                  <div className="text-blue-500 animate-pulse">
                    <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
                    </svg>
                  </div>
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">SportZone</h1>
                <p className="text-slate-400">Connectez-vous à votre compte</p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                {/* Email */}
                <div className="mb-6">
                  <label htmlFor="login-email" className="sr-only">Email</label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    required
                    aria-invalid={!!error}
                    aria-describedby={error ? 'login-error' : undefined}
                    className="w-full bg-transparent border border-blue-500/20 rounded-xl px-4 py-3.5 text-white outline-none focus:border-blue-500 transition-all"
                    placeholder="Email"
                    disabled={loading}
                  />
                </div>

                {/* Password */}
                <div className="mb-6">
                  <label htmlFor="login-password" className="sr-only">Mot de passe</label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(''); }}
                      required
                      minLength="6"
                      aria-invalid={!!error}
                      aria-describedby={error ? 'login-error' : undefined}
                      className="w-full bg-transparent border border-blue-500/20 rounded-xl pl-4 pr-12 py-3.5 text-white outline-none focus:border-blue-500 transition-all"
                      placeholder="Mot de passe"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-400 transition"
                      disabled={loading}
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {showPassword ? (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.59 6.59m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* Remember me & Forgot password */}
                <div className="flex justify-between items-center mb-8">
                  <label className="flex items-center gap-3 cursor-pointer text-slate-300">
                    <input 
                      type="checkbox" 
                      checked={remember} 
                      onChange={(e) => setRemember(e.target.checked)} 
                      className="sr-only" 
                      disabled={loading}
                    />
                    <div className="relative w-5 h-5">
                      <div className={`absolute inset-0 border-2 rounded ${remember ? 'border-blue-500 bg-blue-500' : 'border-blue-500/40 bg-slate-800/50'}`} />
                      {remember && (
                        <svg className="absolute inset-0 w-full h-full text-white" viewBox="0 0 12 10" fill="none">
                          <path d="M1 5l3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <span className="text-sm">Se souvenir de moi</span>
                  </label>
                  <Link to="/forgot-password" className="text-blue-500 text-sm hover:underline">
                    Mot de passe oublié ?
                  </Link>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-3.5 rounded-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Connexion en cours...</span>
                    </div>
                  ) : (
                    'Se connecter'
                  )}
                </button>
              </form>

              <div className="text-center text-slate-400 text-sm mt-8">
                Nouveau sur SportZone ?{' '}
                <Link to="/signup" className="text-blue-500 font-semibold hover:underline">
                  Créer un compte
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}