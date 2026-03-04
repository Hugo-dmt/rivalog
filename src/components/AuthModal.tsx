import React, { useState } from 'react';
import { useAppStore } from '../store';
import { loginWithGoogle, loginWithEmail, registerWithEmail, logout, completeGoogleProfile } from '../services/authService';
import { motion } from 'motion/react';
import { LogIn, UserPlus, LogOut, Check } from 'lucide-react';

export default function AuthModal({ onClose }: { onClose: () => void }) {
  const { user } = useAppStore();
  const [isLogin, setIsLogin] = useState(true);
  const [needsPseudo, setNeedsPseudo] = useState(false);
  const [pendingUser, setPendingUser] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (needsPseudo && pendingUser) {
        await completeGoogleProfile(pendingUser.uid, pendingUser.email, pseudo);
        onClose();
        return;
      }

      if (isLogin) {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(email, password, pseudo);
      }
      onClose();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await loginWithGoogle();
      if (result?.needsProfile) {
        setPendingUser(result.user);
        setNeedsPseudo(true);
      } else {
        onClose();
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (user) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={onClose}>
        <div className="bg-white p-8 rounded-[32px] w-full max-w-sm text-center" onClick={e => e.stopPropagation()}>
          <h2 className="text-2xl font-bold mb-4">Welcome, {user.pseudo}#{user.discriminator}</h2>
          <button onClick={logout} className="bg-red-500 text-white px-6 py-3 rounded-full font-bold flex items-center justify-center gap-2 w-full">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </div>
    );
  }

  if (needsPseudo) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={onClose}>
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-[32px] w-full max-w-sm shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          <h2 className="text-2xl font-black text-surface mb-6 text-center">
            Choose a Pseudo
          </h2>
          <p className="text-sm text-gray-400 mb-6 text-center">
            Almost there! Please choose a nickname to complete your profile.
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Pseudo"
              value={pseudo}
              onChange={e => setPseudo(e.target.value)}
              className="w-full p-4 bg-gray-50 rounded-xl font-bold text-surface focus:outline-none focus:ring-2 focus:ring-teal/20"
              required
              autoFocus
            />
            <button type="submit" className="w-full bg-teal text-white py-4 rounded-xl font-bold shadow-lg shadow-teal/20 flex items-center justify-center gap-2">
              <Check className="w-5 h-5" /> Finish Setup
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={onClose}>
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white p-8 rounded-[32px] w-full max-w-sm shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-2xl font-black text-surface mb-6 text-center">
          {isLogin ? 'Login' : 'Create Account'}
        </h2>

        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input
              type="text"
              placeholder="Pseudo"
              value={pseudo}
              onChange={e => setPseudo(e.target.value)}
              className="w-full p-4 bg-gray-50 rounded-xl font-bold text-surface focus:outline-none focus:ring-2 focus:ring-teal/20"
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full p-4 bg-gray-50 rounded-xl font-bold text-surface focus:outline-none focus:ring-2 focus:ring-teal/20"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full p-4 bg-gray-50 rounded-xl font-bold text-surface focus:outline-none focus:ring-2 focus:ring-teal/20"
            required
          />

          <button type="submit" className="w-full bg-teal text-white py-4 rounded-xl font-bold shadow-lg shadow-teal/20">
            {isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400 mb-4">Or continue with</p>
          <button 
            onClick={handleGoogleLogin}
            className="w-full bg-white border-2 border-gray-100 text-surface py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            Google
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-gray-400">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)} className="text-teal font-bold hover:underline">
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
