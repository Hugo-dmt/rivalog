import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Home, Settings, LogIn, User } from 'lucide-react';
import { cn } from '../lib/utils';
import SettingsModal from './SettingsModal';
import AuthModal from './AuthModal';
import { useAppStore } from '../store';

export interface MenuItem {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: 'default' | 'danger' | 'accent';
}

interface BurgerMenuProps {
  customItems?: MenuItem[];
  className?: string;
}

export default function BurgerMenu({ customItems = [], className }: BurgerMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const navigate = useNavigate();
  const { language, user } = useAppStore();

  const t = {
    home: language === 'fr' ? 'Accueil' : 'Home',
    settings: language === 'fr' ? 'Paramètres' : 'Settings',
    menu: language === 'fr' ? 'Menu' : 'Menu',
    login: language === 'fr' ? 'Connexion / Inscription' : 'Login / Sign Up',
    profile: language === 'fr' ? 'Profil' : 'Profile',
  };

  const defaultItems: MenuItem[] = [
    {
      label: t.home,
      icon: <Home className="w-5 h-5" />,
      onClick: () => navigate('/'),
    },
  ];

  const authItem: MenuItem = {
    label: user ? t.profile : t.login,
    icon: user ? <User className="w-5 h-5" /> : <LogIn className="w-5 h-5" />,
    onClick: () => setShowAuth(true),
    variant: user ? 'accent' : 'default',
  };

  const settingsItem: MenuItem = {
    label: t.settings,
    icon: <Settings className="w-5 h-5" />,
    onClick: () => setShowSettings(true),
  };

  const allItems = [...customItems, ...defaultItems, authItem, settingsItem];

  return (
    <div className={className}>
      <button 
        onClick={() => setIsOpen(true)}
        className="p-3 bg-white/10 hover:bg-white/20 active:bg-white/30 rounded-full backdrop-blur-md transition-colors text-current"
      >
        <Menu className="w-6 h-6" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
            />

            {/* Menu Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-3/4 max-w-xs bg-surface text-white z-50 shadow-2xl p-6 flex flex-col"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black tracking-tight">{t.menu}</h2>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-2 flex-1 overflow-y-auto">
                {allItems.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      item.onClick();
                      setIsOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-4 p-4 rounded-2xl transition-all font-bold text-left",
                      item.variant === 'danger' 
                        ? "bg-red-500/10 text-red-400 hover:bg-red-500/20" 
                        : item.variant === 'accent'
                        ? "bg-teal/10 text-teal hover:bg-teal/20"
                        : "hover:bg-white/10 text-gray-200 hover:text-white"
                    )}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-8 pt-8 border-t border-white/10 text-center text-xs text-gray-500 uppercase tracking-widest">
                ScoreKeeper v1.0
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
