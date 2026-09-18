import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function Signup() {
  const [formData, setFormData] = useState({
    firstName: '',  
    lastName: '',  
    email: '', 
    password: '', 
    confirm: '',
    phone: '', 
    avatar: ''
  });
  
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const validateForm = () => {
    if (!formData.firstName.trim()) return 'Le prénom est requis';
    if (!formData.lastName.trim()) return 'Le nom est requis';
    if (!formData.email.trim()) return 'L\'email est requis';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return 'Format email invalide';
    if (!formData.password) return 'Le mot de passe est requis';
    if (formData.password.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
    if (formData.password !== formData.confirm) return 'Les mots de passe ne correspondent pas';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');

    const userData = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      phone: formData.phone || '',
    };

    try {
      await api.post('/auth/register', userData);

      setSuccess(true);

      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error) {
      console.error('❌ Erreur inscription:', error);
      if (error.code === 'ERR_NETWORK') {
        setError('Impossible de se connecter au serveur. Vérifiez que le backend est démarré.');
      } else {
        setError(error.response?.data?.message || "Erreur lors de l'inscription. Veuillez réessayer.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-950 via-slate-900 to-gray-900">
      <div className="w-full max-w-md relative z-10">
        <div className="bg-slate-900/95 backdrop-blur-2xl border border-blue-500/20 rounded-2xl p-8 relative overflow-hidden">
          {success ? (
            <div className="text-center py-10">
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
              <h3 className="text-2xl font-bold text-white mb-2">Inscription réussie !</h3>
              <p className="text-slate-400">Bienvenue chez SportZone</p>
              <p className="text-slate-500 text-sm mt-4">Redirection vers la page de connexion...</p>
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
                <p className="text-slate-400">Créer ton compte</p>
              </div>

              {error && (
                <div role="alert" className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl animate-fade-in">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    <div>
                      <p className="text-red-400 font-medium">Erreur d'inscription</p>
                      <p className="text-red-400/80 text-sm mt-1">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Prénom & Nom */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="signup-firstName" className="sr-only">Prénom</label>
                    <input
                      id="signup-firstName"
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                      className="w-full bg-transparent border border-blue-500/20 rounded-xl px-4 py-3.5 text-white outline-none focus:border-blue-500 transition-all"
                      placeholder="Prénom"
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label htmlFor="signup-lastName" className="sr-only">Nom</label>
                    <input
                      id="signup-lastName"
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                      className="w-full bg-transparent border border-blue-500/20 rounded-xl px-4 py-3.5 text-white outline-none focus:border-blue-500 transition-all"
                      placeholder="Nom"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="signup-email" className="sr-only">Email</label>
                  <input
                    id="signup-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full bg-transparent border border-blue-500/20 rounded-xl px-4 py-3.5 text-white outline-none focus:border-blue-500 transition-all"
                    placeholder="Email"
                    disabled={loading}
                  />
                </div>

                {/* Téléphone */}
                <div className="flex gap-3 items-center">
                  <div className="flex items-center bg-slate-800/50 border border-blue-500/20 rounded-xl px-4 py-3.5 min-w-[120px]">
                    <span className="text-white font-medium">+216</span>
                  </div>
                  <label htmlFor="signup-phone" className="sr-only">Numéro de téléphone</label>
                  <input
                    id="signup-phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Numéro de téléphone"
                    className="flex-1 bg-transparent border border-blue-500/20 rounded-xl px-4 py-3.5 text-white outline-none focus:border-blue-500 transition-all"
                    disabled={loading}
                  />
                </div>

                {/* Mots de passe */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <label htmlFor="signup-password" className="sr-only">Mot de passe</label>
                    <input
                      id="signup-password"
                      type={showPass ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength="6"
                      className="w-full bg-transparent border border-blue-500/20 rounded-xl pl-4 pr-12 py-3.5 text-white outline-none focus:border-blue-500 transition-all"
                      placeholder="Mot de passe"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-400 transition"
                      disabled={loading}
                      aria-label={showPass ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {showPass ? (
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
                  <div className="relative">
                    <label htmlFor="signup-confirm" className="sr-only">Confirmer le mot de passe</label>
                    <input
                      id="signup-confirm"
                      type={showConfirm ? 'text' : 'password'}
                      name="confirm"
                      value={formData.confirm}
                      onChange={handleChange}
                      required
                      minLength="6"
                      className="w-full bg-transparent border border-blue-500/20 rounded-xl pl-4 pr-12 py-3.5 text-white outline-none focus:border-blue-500 transition-all"
                      placeholder="Confirmer"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-400 transition"
                      disabled={loading}
                      aria-label={showConfirm ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {showConfirm ? (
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

                {/* Bouton d'inscription */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-3.5 rounded-xl transition-all ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}`}
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Inscription en cours...</span>
                    </div>
                  ) : (
                    'Créer mon compte'
                  )}
                </button>
              </form>

              <div className="mt-8 text-center text-slate-400">
                Déjà membre ?{' '}
                <Link
                  to="/login"
                  className="text-blue-500 font-semibold hover:underline hover:text-blue-400 transition"
                >
                  Se connecter
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
