import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore, Match, GameType, Player } from '../store';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Trophy, RotateCcw, X, Check, Minus, Plus, Info, Target, History, Medal, BookOpen, LogOut } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import BurgerMenu, { MenuItem } from '../components/BurgerMenu';

export default function MatchPlay() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { matches, games, players, updateMatchScore, finishMatch, deleteMatch, language } = useAppStore();
  
  const match = matches.find(m => m.id === matchId);
  const game = games.find(g => g.id === match?.gameTypeId);

  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [inputScore, setInputScore] = useState<string>('');
  const [showRules, setShowRules] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showAbandonConfirm, setShowAbandonConfirm] = useState(false);
  const [laideBarrePlayer, setLaideBarrePlayer] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const t = {
    rules: language === 'fr' ? 'Règles' : 'Rules',
    history: language === 'fr' ? 'Historique' : 'History',
    endGame: language === 'fr' ? 'Terminer la partie' : 'End Game',
    abandon: language === 'fr' ? 'Abandonner la partie' : 'Abandon Match',
    confirmAbandonTitle: language === 'fr' ? 'Abandonner ?' : 'Abandon Match?',
    confirmAbandon: language === 'fr' ? 'Êtes-vous sûr de vouloir abandonner ? La partie sera supprimée.' : 'Are you sure you want to abandon? The match will be deleted.',
    yesAbandon: language === 'fr' ? 'Oui, abandonner' : 'Yes, abandon',
    cancel: language === 'fr' ? 'Annuler' : 'Cancel',
    countdown: language === 'fr' ? 'Compte à rebours' : 'Countdown',
    target: language === 'fr' ? 'Cible' : 'Target',
    turnOf: language === 'fr' ? 'Tour de' : 'Turn of',
    enterScore: language === 'fr' ? 'Entrez le score' : 'Enter score',
    validate: language === 'fr' ? 'Valider' : 'Validate',
    replay: language === 'fr' ? 'Rejouer' : 'Play Again',
    newGame: language === 'fr' ? 'Choisir un nouveau jeu' : 'Choose New Game',
    winner: language === 'fr' ? 'Vainqueur' : 'Winner',
    rounds: language === 'fr' ? 'tours' : 'rounds',
    pts: language === 'fr' ? 'pts' : 'pts',
    gameOver: language === 'fr' ? 'Partie Terminée !' : 'Game Over!',
    ranking: language === 'fr' ? 'Classement' : 'Ranking',
  };

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [selectedPlayerId]);

  if (!match || !game) return <div>Match not found</div>;

  if (match.isFinished) {
    return (
      <MatchSummary 
        match={match} 
        game={game} 
        players={players} 
        onReplay={() => navigate(`/order/${game.id}?players=${match.players.map(p => p.playerId).join(',')}`)}
        onHome={() => navigate('/')} 
      />
    );
  }

  const isTurnBased = ['darts-301', 'darts-501', 'molkky', 'yaniv'].includes(game.id);
  const isDarts = game.id.startsWith('darts');
  
  // Calculate provisional ranks
  const getProvisionalRanks = () => {
    const sorted = [...match.players].sort((a, b) => {
      // If already finished, use their assigned rank
      if (a.isFinished && b.isFinished) return (a.rank || 0) - (b.rank || 0);
      if (a.isFinished) return -1;
      if (b.isFinished) return 1;

      // Otherwise calculate based on score
      if (game.winCondition === 'highest') return b.score - a.score;
      if (game.winCondition === 'lowest') return a.score - b.score;
      
      // For exact, distance to target
      const target = game.scoreType === 'countdown' ? 0 : (game.defaultTargetScore || 0);
      return Math.abs(a.score - target) - Math.abs(b.score - target);
    });

    return sorted.reduce((acc, p, idx) => {
      acc[p.playerId] = p.rank || idx + 1;
      return acc;
    }, {} as Record<string, number>);
  };

  const provisionalRanks = getProvisionalRanks();

  let activePlayerId = selectedPlayerId;
  
  if (isTurnBased && !selectedPlayerId) {
    const unfinishedPlayers = match.players.filter(p => !p.isFinished);
    if (unfinishedPlayers.length > 0) {
      let minTurns = Math.min(...unfinishedPlayers.map(p => p.history.length));
      const nextPlayer = unfinishedPlayers.find(p => p.history.length === minTurns);
      if (nextPlayer) activePlayerId = nextPlayer.playerId;
    }
  } else if (game.id === 'petanque' && !selectedPlayerId) {
    const unfinishedPlayers = match.players.filter(p => !p.isFinished);
    if (unfinishedPlayers.length > 0) {
      const lowestScorer = unfinishedPlayers.reduce((prev, curr) => prev.score < curr.score ? prev : curr);
      activePlayerId = lowestScorer.playerId;
    }
  }

  const handleScoreSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const score = parseInt(inputScore, 10);
    if (!isNaN(score) && activePlayerId) {
      const player = match.players.find(p => p.playerId === activePlayerId);
      if (isDarts && player && player.score - score < 0) {
        setLaideBarrePlayer(players.find(p => p.id === activePlayerId)?.name || 'Joueur');
        setTimeout(() => setLaideBarrePlayer(null), 3000);
      }

      updateMatchScore(match.id, activePlayerId, score);
      setInputScore('');
      if (!isTurnBased) setSelectedPlayerId(null);
      if (inputRef.current) inputRef.current.focus();
    }
  };

  const menuItems: MenuItem[] = [
    {
      label: t.rules,
      icon: <BookOpen className="w-5 h-5" />,
      onClick: () => setShowRules(true),
    },
    {
      label: t.history,
      icon: <History className="w-5 h-5" />,
      onClick: () => setShowHistory(true),
    },
    {
      label: t.endGame,
      icon: <Check className="w-5 h-5" />,
      onClick: () => finishMatch(match.id),
      variant: 'accent',
    },
    {
      label: t.abandon,
      icon: <LogOut className="w-5 h-5" />,
      onClick: () => setShowAbandonConfirm(true),
      variant: 'danger',
    },
  ];

  return (
    <div className="min-h-screen bg-background text-surface flex flex-col">
      {/* Header */}
      <div className="p-4 flex items-center justify-between bg-white shadow-sm sticky top-0 z-20">
        <button onClick={() => navigate('/')} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-surface" />
        </button>
        
        <div className="flex flex-col items-center">
          <h1 className="text-lg font-bold flex items-center gap-2 text-surface">
            {game.icon} {game.name}
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-teal bg-teal/10 px-2 py-0.5 rounded-full">
            <Target className="w-3 h-3" />
            {game.scoreType === 'countdown' ? t.countdown : t.target}: {game.defaultTargetScore || '∞'}
          </div>
        </div>

        <BurgerMenu customItems={menuItems} />
      </div>

      {/* Scoreboard */}
      <div className="flex-1 overflow-y-auto p-4 pb-32">
        <div className="grid grid-cols-2 gap-4">
          {match.players.map(mp => {
            const player = players.find(p => p.id === mp.playerId);
            const isActive = mp.playerId === activePlayerId;
            const rank = provisionalRanks[mp.playerId];
            
            return (
              <motion.div 
                key={mp.playerId}
                layout
                onClick={() => !mp.isFinished && setSelectedPlayerId(mp.playerId)}
                className={cn(
                  "relative p-4 rounded-[28px] border-2 transition-all cursor-pointer overflow-hidden",
                  isActive ? "bg-teal border-teal shadow-lg scale-105 z-10 text-white" : "bg-white border-gray-100 opacity-80",
                  mp.isFinished && "opacity-40 grayscale border-gray-200"
                )}
              >
                {isActive && (
                  <motion.div 
                    layoutId="active-glow"
                    className="absolute inset-0 bg-white/10 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  />
                )}
                
                {/* Rank Badge */}
                <div className={cn(
                  "absolute top-2 left-2 flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-tighter",
                  rank === 1 ? "bg-yellow-400 text-black" : 
                  rank === 2 ? "bg-gray-200 text-black" : 
                  rank === 3 ? "bg-orange text-white" : "bg-gray-100 text-gray-500"
                )}>
                  <Medal className="w-2.5 h-2.5" /> {rank}{rank === 1 ? 'st' : rank === 2 ? 'nd' : rank === 3 ? 'rd' : 'th'}
                </div>

                <div className="flex items-center gap-2 mb-2 mt-4 relative">
                  <div className={cn("w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold text-white shadow-sm", player?.avatarColor)}>
                    {player?.name.substring(0, 2)}
                  </div>
                  <span className="font-medium truncate text-sm">{player?.name}</span>
                  {mp.isFinished && <Check className="w-4 h-4 text-emerald-500 ml-auto" />}
                </div>
                <div className="text-4xl font-mono font-bold text-center my-2 relative">
                  {mp.score}
                </div>
                <div className="text-[10px] text-center opacity-60 uppercase tracking-tighter relative">
                  {mp.isFinished ? 'Finished' : (game.scoreType === 'countdown' ? 'Remaining' : `Target: ${game.defaultTargetScore || '∞'}`)}
                </div>
                
                {mp.history.length > 0 && (() => {
                  const lastH = mp.history[mp.history.length - 1];
                  const isObj = typeof lastH === 'object';
                  const delta = isObj ? lastH.delta : lastH;
                  const label = isObj ? lastH.label : undefined;
                  return (
                    <div className={cn("absolute top-2 right-2 text-[10px] font-mono px-1.5 py-0.5 rounded", label === 'LAIDE BARRE !' ? "bg-red-500 text-white font-bold" : "opacity-50 bg-black/20")}>
                      {label === 'LAIDE BARRE !' ? 'LAIDE BARRE' : `${delta > 0 ? '+' : ''}${delta}`}
                    </div>
                  );
                })()}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[32px] shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-30 border-t border-gray-100">
        <div className="p-6 safe-area-pb">
          <form onSubmit={handleScoreSubmit} className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="number"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={inputScore}
                  onChange={(e) => setInputScore(e.target.value)}
                  placeholder="Enter score..."
                  className="w-full bg-background border-2 border-gray-100 rounded-2xl px-4 py-4 text-2xl font-mono font-bold text-surface focus:border-teal focus:outline-none transition-colors placeholder:text-gray-300"
                />
                {inputScore && (
                  <button 
                    type="button"
                    onClick={() => setInputScore('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-surface"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              
              <button
                type="submit"
                disabled={!inputScore}
                className="bg-teal disabled:bg-gray-200 disabled:text-gray-400 text-white w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all"
              >
                <Check className="w-8 h-8" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Rules Modal */}
      <AnimatePresence>
        {showRules && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setShowRules(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[32px] p-8 max-h-[80vh] overflow-y-auto shadow-2xl border border-gray-100"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                <h2 className="text-xl font-bold flex items-center gap-2 text-surface">
                  {game.icon} Rules
                </h2>
                <button onClick={() => setShowRules(false)} className="p-2 hover:bg-gray-100 rounded-full text-gray-400">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="prose prose-sm max-w-none text-gray-600">
                <ReactMarkdown>{game.rules}</ReactMarkdown>
              </div>
              <button 
                onClick={() => setShowRules(false)}
                className="md-button-primary w-full mt-8"
              >
                Got it!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* History Modal */}
      <AnimatePresence>
        {showHistory && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setShowHistory(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[32px] p-8 max-h-[80vh] overflow-y-auto shadow-2xl border border-gray-100"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                <h2 className="text-xl font-bold flex items-center gap-2 text-surface">
                  <History className="w-6 h-6 text-teal" /> Score History
                </h2>
                <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-gray-100 rounded-full text-gray-400">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-6">
                {match.players.map(mp => {
                  const p = players.find(pl => pl.id === mp.playerId);
                  return (
                    <div key={mp.playerId} className="space-y-2">
                      <div className="flex items-center gap-2 border-b border-gray-100 pb-1">
                        <div className={cn("w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold text-white", p?.avatarColor)}>
                          {p?.name.substring(0, 2)}
                        </div>
                        <span className="font-bold text-sm text-surface">{p?.name}</span>
                        <span className="ml-auto font-mono text-xs text-gray-400">Total: {mp.score}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {mp.history.length === 0 ? (
                          <span className="text-xs text-gray-400 italic">No scores yet</span>
                        ) : (
                          mp.history.map((s, idx) => {
                            const isObj = typeof s === 'object';
                            const delta = isObj ? s.delta : s;
                            const label = isObj ? s.label : undefined;
                            const isLaideBarre = label === 'LAIDE BARRE !';
                            
                            return (
                              <div key={idx} className={cn("px-2 py-1 rounded text-xs font-mono border", isLaideBarre ? "bg-red-50 border-red-200" : "bg-background border-gray-100")}>
                                <span className="text-gray-400 mr-1">R{idx+1}:</span>
                                {label ? (
                                  <span className={isLaideBarre ? "text-red-500 font-bold" : "text-gray-500 font-bold"}>{label} ({delta})</span>
                                ) : (
                                  <span className={delta > 0 ? "text-teal" : delta < 0 ? "text-red-500" : "text-gray-400"}>
                                    {delta > 0 ? '+' : ''}{delta}
                                  </span>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button 
                onClick={() => setShowHistory(false)}
                className="md-button-ghost w-full mt-8"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Abandon Confirmation Modal */}
      <AnimatePresence>
        {showAbandonConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setShowAbandonConfirm(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-xs rounded-[32px] p-8 shadow-2xl text-center"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogOut className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-surface mb-2">{t.confirmAbandonTitle}</h3>
              <p className="text-gray-500 text-sm mb-8">
                {t.confirmAbandon}
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    deleteMatch(match.id);
                    navigate('/');
                  }}
                  className="bg-red-500 text-white py-3 rounded-full font-bold shadow-lg shadow-red-500/20"
                >
                  {t.yesAbandon}
                </button>
                <button 
                  onClick={() => setShowAbandonConfirm(false)}
                  className="bg-gray-100 text-surface py-3 rounded-full font-bold"
                >
                  {t.cancel}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Laide Barre Popup */}
      <AnimatePresence>
        {laideBarrePlayer && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -50 }}
            className="fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
          >
            <div className="bg-red-500 text-white px-8 py-6 rounded-[32px] shadow-2xl border-4 border-white transform rotate-[-5deg]">
              <h2 className="text-4xl font-black uppercase tracking-tighter whitespace-nowrap">LAIDE BARRE !</h2>
              <p className="text-center font-bold mt-1 opacity-90">{laideBarrePlayer} a craqué !</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MatchSummary({ match, game, players, onReplay, onHome }: { match: Match, game: GameType, players: Player[], onReplay: () => void, onHome: () => void }) {
  const { language } = useAppStore();
  const winner = players.find(p => p.id === match.winnerId);
  
  const t = {
    victory: language === 'fr' ? 'Victoire !' : 'Victory!',
    winner: language === 'fr' ? 'Vainqueur' : 'Winner',
    replay: language === 'fr' ? 'Rejouer' : 'Play Again',
    newGame: language === 'fr' ? 'Choisir un nouveau jeu' : 'Choose New Game',
  };
  
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white p-10 rounded-[40px] shadow-2xl w-full max-w-md border border-gray-100"
      >
        <div className="w-24 h-24 bg-orange/10 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-orange/20">
          <Trophy className="w-12 h-12 text-orange" />
        </div>
        
        <h1 className="text-4xl font-black text-surface mb-2">{t.victory}</h1>
        <p className="text-gray-400 font-medium mb-8 uppercase tracking-widest text-xs">{game.name}</p>
        
        <div className="mb-8">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">{t.winner}</p>
          <div className="flex items-center justify-center gap-4 bg-background p-6 rounded-[32px] border border-gray-100">
             <div className={cn("w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg", winner?.avatarColor)}>
                {winner?.name.substring(0, 2)}
             </div>
             <span className="text-3xl font-black text-surface">{winner?.name}</span>
          </div>
        </div>

        <div className="space-y-3 mb-10">
          {match.players
            .sort((a, b) => (a.rank || 0) - (b.rank || 0))
            .map(mp => {
              const p = players.find(pl => pl.id === mp.playerId);
              const rank = mp.rank;
              return (
                <div key={mp.playerId} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shadow-sm",
                      rank === 1 ? "bg-yellow-400 text-black" : 
                      rank === 2 ? "bg-gray-200 text-black" : 
                      rank === 3 ? "bg-orange text-white" : "bg-white text-gray-400"
                    )}>
                      {rank}
                    </span>
                    <span className="font-bold text-gray-600">{p?.name}</span>
                  </div>
                  <span className="font-mono font-bold text-surface">{mp.score}</span>
                </div>
              );
            })}
        </div>

        <div className="flex flex-col gap-3">
          <button 
            onClick={onReplay}
            className="md-button-primary w-full py-5 text-lg"
          >
            <RotateCcw className="w-6 h-6" /> {t.replay}
          </button>
          <button 
            onClick={onHome}
            className="md-button-ghost w-full py-4"
          >
            {t.newGame}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
