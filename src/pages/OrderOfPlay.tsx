import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAppStore, Player } from '../store';
import { cn } from '../lib/utils';
import { motion, Reorder, AnimatePresence } from 'motion/react';
import { ArrowLeft, Play, Dices, X, Trash2, AlertCircle } from 'lucide-react';
import BurgerMenu from '../components/BurgerMenu';

export default function OrderOfPlay() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { games, players, startMatch, language } = useAppStore();
  
  const game = games.find(g => g.id === gameId);
  const playerIds = searchParams.get('players')?.split(',') || [];
  
  const [orderedPlayers, setOrderedPlayers] = useState<Player[]>([]);
  const [playerToDelete, setPlayerToDelete] = useState<string | null>(null);

  const t = {
    orderOfPlay: language === 'fr' ? 'Ordre de jeu' : 'Order of Play',
    dragToReorder: language === 'fr' ? 'Glisser pour réorganiser' : 'Drag to reorder',
    shuffle: language === 'fr' ? 'Mélanger' : 'Shuffle',
    position: language === 'fr' ? 'Position' : 'Position',
    needPlayers: language === 'fr' ? 'Il faut au moins' : 'Need at least',
    players: language === 'fr' ? 'joueurs' : 'players',
    start: language === 'fr' ? 'Commencer' : 'Start',
    removePlayer: language === 'fr' ? 'Retirer le joueur ?' : 'Remove Player?',
    confirmRemove: language === 'fr' ? 'Voulez-vous vraiment retirer' : 'Are you sure you want to remove',
    fromMatch: language === 'fr' ? 'de cette partie ?' : 'from this match?',
    yesRemove: language === 'fr' ? 'Oui, retirer' : 'Yes, remove',
    cancel: language === 'fr' ? 'Annuler' : 'Cancel',
  };

  useEffect(() => {
    const initialPlayers = playerIds
      .map(id => players.find(p => p.id === id))
      .filter((p): p is Player => !!p);
    setOrderedPlayers(initialPlayers);
  }, [players, searchParams]);

  if (!game) return <div>Game not found</div>;

  const handleStart = () => {
    const matchId = startMatch(game.id, orderedPlayers.map(p => p.id));
    navigate(`/match/${matchId}`);
  };

  const handleShuffle = () => {
    const shuffled = [...orderedPlayers].sort(() => Math.random() - 0.5);
    setOrderedPlayers(shuffled);
  };

  const removePlayer = (id: string) => {
    setOrderedPlayers(orderedPlayers.filter(p => p.id !== id));
    setPlayerToDelete(null);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="bg-white sticky top-0 z-10 shadow-sm">
        <div className="p-4 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-surface" />
          </button>
          <div className="flex-1 ml-4">
            <h1 className="text-xl font-bold">{t.orderOfPlay}</h1>
            <p className="text-xs text-gray-500 uppercase tracking-wider">{game.name}</p>
          </div>
          <BurgerMenu />
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-widest">
            {t.dragToReorder}
          </h2>
          <button 
            onClick={handleShuffle}
            className="flex items-center gap-2 text-teal font-bold text-sm hover:opacity-80 transition-opacity"
          >
            <Dices className="w-4 h-4" /> {t.shuffle}
          </button>
        </div>

        <Reorder.Group 
          axis="y" 
          values={orderedPlayers} 
          onReorder={setOrderedPlayers}
          className="space-y-3"
        >
          {orderedPlayers.map((player) => (
            <Reorder.Item 
              key={player.id} 
              value={player}
              className="relative"
            >
              <div className="md-card flex items-center gap-4 cursor-grab active:cursor-grabbing">
                <div className={cn("w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-inner", player.avatarColor)}>
                  {player.name.substring(0, 2)}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-surface">{player.name}</h3>
                  <p className="text-xs text-gray-400">{t.position} {orderedPlayers.indexOf(player) + 1}</p>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlayerToDelete(player.id);
                  }}
                  className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>

        {orderedPlayers.length < game.minPlayers && (
          <div className="flex items-center gap-2 p-4 bg-orange/10 text-orange rounded-2xl border border-orange/20">
            <AlertCircle className="w-5 h-5" />
            <p className="text-sm font-medium">{t.needPlayers} {game.minPlayers} {t.players}</p>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-md border-t border-gray-100 safe-area-pb flex gap-4">
        <button
          onClick={handleStart}
          disabled={orderedPlayers.length < game.minPlayers}
          className="md-button-primary flex-1"
        >
          {t.start} <Play className="w-5 h-5 fill-current" />
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {playerToDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setPlayerToDelete(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-xs rounded-[32px] p-8 shadow-2xl text-center"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-surface mb-2">{t.removePlayer}</h3>
              <p className="text-gray-500 text-sm mb-8">
                {t.confirmRemove} {orderedPlayers.find(p => p.id === playerToDelete)?.name} {t.fromMatch}
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => removePlayer(playerToDelete)}
                  className="bg-red-500 text-white py-3 rounded-full font-bold shadow-lg shadow-red-500/20"
                >
                  {t.yesRemove}
                </button>
                <button 
                  onClick={() => setPlayerToDelete(null)}
                  className="bg-gray-100 text-surface py-3 rounded-full font-bold"
                >
                  {t.cancel}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
