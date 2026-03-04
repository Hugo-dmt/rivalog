import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Plus, UserPlus, ArrowLeft, Info, X, ChevronRight, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import BurgerMenu, { MenuItem } from '../components/BurgerMenu';

export default function GameSetup() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const { games, players, addPlayer, startMatch, matches, language } = useAppStore();
  
  const game = games.find(g => g.id === gameId);
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([]);
  const [isAddingPlayer, setIsAddingPlayer] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [showRules, setShowRules] = useState(false);

  const t = {
    rules: language === 'fr' ? 'Règles' : 'Rules',
    recentGames: language === 'fr' ? 'Parties récentes' : 'Recent Games',
    winner: language === 'fr' ? 'Vainqueur' : 'Winner',
    inProgress: language === 'fr' ? 'En cours' : 'In Progress',
    selectPlayers: language === 'fr' ? 'Sélectionner les joueurs' : 'Select Players',
    newPlayer: language === 'fr' ? 'Nouveau joueur' : 'New Player',
    enterName: language === 'fr' ? 'Entrer un nom...' : 'Enter name...',
    add: language === 'fr' ? 'Ajouter' : 'Add',
    startGame: language === 'fr' ? 'Commencer' : 'Start Game',
    gotIt: language === 'fr' ? 'Compris !' : 'Got it!',
  };

  if (!game) return <div>Game not found</div>;

  const togglePlayer = (id: string) => {
    if (selectedPlayers.includes(id)) {
      setSelectedPlayers(selectedPlayers.filter(p => p !== id));
    } else {
      if (selectedPlayers.length < game.maxPlayers) {
        setSelectedPlayers([...selectedPlayers, id]);
      }
    }
  };

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlayerName.trim()) {
      addPlayer(newPlayerName.trim());
      setNewPlayerName('');
      setIsAddingPlayer(false);
    }
  };

  const handleStartGame = () => {
    if (selectedPlayers.length >= game.minPlayers) {
      navigate(`/order/${game.id}?players=${selectedPlayers.join(',')}`);
    }
  };

  // Get recent matches for this game
  const recentMatches = matches
    .filter(m => m.gameTypeId === game.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  const menuItems: MenuItem[] = [
    {
      label: t.rules,
      icon: <BookOpen className="w-5 h-5" />,
      onClick: () => setShowRules(true),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white sticky top-0 z-10 shadow-sm">
        <div className="p-4 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <div className="flex-1 ml-4">
            <h1 className="text-xl font-bold flex items-center gap-2">
              <span>{game.icon}</span> {game.name}
            </h1>
          </div>
          <BurgerMenu customItems={menuItems} />
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Recent Games */}
        {recentMatches.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">{t.recentGames}</h2>
            <div className="space-y-2">
              {recentMatches.map(match => (
                <div key={match.id} className="bg-white p-3 rounded-lg border border-gray-200 text-sm flex justify-between items-center">
                  <span className="text-gray-600">{new Date(match.date).toLocaleDateString()}</span>
                  <span className="font-medium text-gray-900">
                    {t.winner}: {players.find(p => p.id === match.winnerId)?.name || t.inProgress}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Player Selection */}
        <section>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
              {t.selectPlayers} ({selectedPlayers.length}/{game.maxPlayers})
            </h2>
            <button 
              onClick={() => setIsAddingPlayer(!isAddingPlayer)}
              className="text-indigo-600 text-sm font-medium flex items-center gap-1"
            >
              <UserPlus className="w-4 h-4" /> {t.newPlayer}
            </button>
          </div>

          {isAddingPlayer && (
            <motion.form 
              initial={{ height: 0, opacity: 0 }} 
              animate={{ height: 'auto', opacity: 1 }}
              onSubmit={handleAddPlayer}
              className="mb-4 flex gap-2"
            >
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder={t.enterName}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />
              <button 
                type="submit"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium"
              >
                {t.add}
              </button>
            </motion.form>
          )}

          <div className="grid grid-cols-2 gap-3">
            {players.map(player => {
              const isSelected = selectedPlayers.includes(player.id);
              return (
                <motion.button
                  key={player.id}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => togglePlayer(player.id)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
                    isSelected 
                      ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500" 
                      : "border-gray-200 bg-white hover:border-gray-300"
                  )}
                >
                  <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-white font-bold", player.avatarColor)}>
                    {player.name.substring(0, 2)}
                  </div>
                  <span className="font-medium text-gray-900 flex-1 truncate">{player.name}</span>
                  {isSelected && <Check className="w-5 h-5 text-indigo-600" />}
                </motion.button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Floating Start Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 safe-area-pb">
        <button
          onClick={handleStartGame}
          disabled={selectedPlayers.length < game.minPlayers}
          className="w-full bg-indigo-600 disabled:bg-gray-300 text-white py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-colors"
        >
          {t.startGame} <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Rules Modal */}
      <AnimatePresence>
        {showRules && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setShowRules(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-3xl p-6 max-h-[80vh] overflow-y-auto shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-4">
                <h2 className="text-xl font-bold flex items-center gap-2 text-gray-900">
                  {game.icon} {t.rules}
                </h2>
                <button onClick={() => setShowRules(false)} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="prose prose-sm max-w-none text-gray-700">
                <ReactMarkdown>{game.rules}</ReactMarkdown>
              </div>
              <button 
                onClick={() => setShowRules(false)}
                className="w-full mt-8 bg-indigo-600 text-white py-3 rounded-xl font-bold"
              >
                {t.gotIt}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
