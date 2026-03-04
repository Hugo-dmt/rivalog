import React, { useState } from 'react';
import { useAppStore, GameType, GameCategory } from '../store';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trophy, History, Star, ChevronRight, Gamepad2, PlayCircle, Filter, Search, X, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import BurgerMenu from '../components/BurgerMenu';
import Profile from '../components/Profile';

export default function Home() {
  const { games, favorites, toggleFavorite, matches, players, language, user } = useAppStore();
  const [activeTab, setActiveTab] = React.useState<'games' | 'history' | 'leaderboard' | 'profile'>('games');
  const [showFilter, setShowFilter] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [filterCategory, setFilterCategory] = useState<GameCategory | 'all'>('all');
  const [sortBy, setSortBy] = useState<'alpha' | 'type' | 'recent'>('alpha');

  const t = {
    games: language === 'fr' ? 'Jeux' : 'Games',
    history: language === 'fr' ? 'Historique' : 'History',
    stats: language === 'fr' ? 'Stats' : 'Stats',
    profile: language === 'fr' ? 'Profil' : 'Profile',
    inProgress: language === 'fr' ? 'En cours' : 'In Progress',
    resume: language === 'fr' ? 'Reprendre' : 'Resume',
    favorites: language === 'fr' ? 'Favoris' : 'Favorites',
    allGames: language === 'fr' ? 'Tous les jeux' : 'All Games',
    search: language === 'fr' ? 'Rechercher...' : 'Search games...',
    noGames: language === 'fr' ? 'Aucun jeu trouvé.' : 'No games found matching your filter.',
    noHistory: language === 'fr' ? 'Aucune partie jouée.' : 'No games played yet.',
    winner: language === 'fr' ? 'Vainqueur' : 'Winner',
    hallOfFame: language === 'fr' ? 'Panthéon' : 'Hall of Fame',
    allTime: language === 'fr' ? 'Meilleur score' : 'All Time Best',
    bestTurn: language === 'fr' ? 'Meilleur tour' : 'Best Turn',
    minTurns: language === 'fr' ? 'Tours min' : 'Min Turns',
    maxLaidesBarres: language === 'fr' ? 'Max Laides Barres' : 'Max Laides Barres',
    categories: {
      all: language === 'fr' ? 'Tous' : 'All',
      board: language === 'fr' ? 'Plateau' : 'Board',
      skill: language === 'fr' ? 'Adresse' : 'Skill',
      card: language === 'fr' ? 'Cartes' : 'Card',
      other: language === 'fr' ? 'Autre' : 'Other',
    },
    sort: {
      alpha: language === 'fr' ? 'Alphabétique' : 'Alphabetical',
      type: language === 'fr' ? 'Type' : 'Type',
      recent: language === 'fr' ? 'Récemment joué' : 'Recently Played',
    }
  };

  const inProgressMatches = matches.filter(m => !m.isFinished);

  const filteredGames = games.filter(g => {
    const matchesText = g.name.toLowerCase().includes(filterText.toLowerCase());
    const matchesCategory = filterCategory === 'all' || g.category === filterCategory;
    return matchesText && matchesCategory;
  }).sort((a, b) => {
    if (sortBy === 'alpha') {
      return a.name.localeCompare(b.name);
    } else if (sortBy === 'type') {
      return a.category.localeCompare(b.category);
    } else if (sortBy === 'recent') {
      const lastPlayedA = matches.find(m => m.gameTypeId === a.id)?.date || '';
      const lastPlayedB = matches.find(m => m.gameTypeId === b.id)?.date || '';
      return lastPlayedB.localeCompare(lastPlayedA); // Newest first
    }
    return 0;
  });

  const favoriteGames = filteredGames.filter(g => favorites.includes(g.id));
  const otherGames = filteredGames.filter(g => !favorites.includes(g.id));

  return (
    <div className="pb-24 bg-background min-h-screen">
      <header className="bg-surface text-white p-8 rounded-b-[40px] shadow-xl mb-8">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h1 className="text-4xl font-black mb-1 tracking-tight">ScoreKeeper</h1>
            <p className="opacity-60 text-sm font-medium uppercase tracking-widest">Ready for a match?</p>
          </div>
          <div className="bg-teal p-3 rounded-2xl shadow-lg shadow-teal/20">
            <Trophy className="w-6 h-6" />
          </div>
          <BurgerMenu className="ml-4" />
        </div>
        
        <div className="flex mt-10 bg-white/5 p-1.5 rounded-[20px] backdrop-blur-md overflow-x-auto">
          <button 
            onClick={() => setActiveTab('games')}
            className={cn("flex-1 py-3 px-4 rounded-[14px] text-sm font-bold transition-all whitespace-nowrap", activeTab === 'games' ? "bg-white text-surface shadow-md" : "text-white/50 hover:text-white/80")}
          >
            Games
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={cn("flex-1 py-3 px-4 rounded-[14px] text-sm font-bold transition-all whitespace-nowrap", activeTab === 'history' ? "bg-white text-surface shadow-md" : "text-white/50 hover:text-white/80")}
          >
            History
          </button>
          <button 
            onClick={() => setActiveTab('leaderboard')}
            className={cn("flex-1 py-3 px-4 rounded-[14px] text-sm font-bold transition-all whitespace-nowrap", activeTab === 'leaderboard' ? "bg-white text-surface shadow-md" : "text-white/50 hover:text-white/80")}
          >
            Stats
          </button>
          {user && (
            <button 
              onClick={() => setActiveTab('profile')}
              className={cn("flex-1 py-3 px-4 rounded-[14px] text-sm font-bold transition-all whitespace-nowrap flex items-center justify-center gap-2", activeTab === 'profile' ? "bg-white text-surface shadow-md" : "text-white/50 hover:text-white/80")}
            >
              <User className="w-4 h-4" /> Profile
            </button>
          )}
        </div>
      </header>

      <main className="px-6">
        {activeTab === 'games' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
            {inProgressMatches.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-black text-surface flex items-center gap-2">
                    <PlayCircle className="w-6 h-6 text-teal fill-teal/20" /> {t.inProgress}
                  </h2>
                </div>
                <div className="space-y-4">
                  {inProgressMatches.map(match => {
                    const game = games.find(g => g.id === match.gameTypeId);
                    return (
                      <Link to={`/match/${match.id}`} key={match.id} className="md-card flex items-center gap-4 border-l-4 border-teal">
                        <div className="text-4xl bg-background w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner">
                          {game?.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-black text-surface truncate">{game?.name}</h3>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs font-bold text-teal bg-teal/10 px-2 py-1 rounded-full">
                              {t.resume}
                            </span>
                            <span className="text-xs text-gray-400">
                              {new Date(match.date).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-300" />
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {favoriteGames.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-black text-surface flex items-center gap-2">
                    <Star className="w-6 h-6 text-orange fill-orange" /> {t.favorites}
                  </h2>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {favoriteGames.map(game => (
                    <GameCard key={game.id} game={game} isFavorite={true} toggleFavorite={toggleFavorite} />
                  ))}
                </div>
              </section>
            )}

            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-black text-surface flex items-center gap-2">
                  <Gamepad2 className="w-6 h-6 text-teal" /> {t.allGames}
                </h2>
                <button 
                  onClick={() => setShowFilter(!showFilter)}
                  className={cn("p-2 rounded-full transition-colors", showFilter ? "bg-teal text-white" : "bg-gray-100 text-gray-400 hover:text-teal")}
                >
                  <Filter className="w-5 h-5" />
                </button>
              </div>

              <AnimatePresence>
                {showFilter && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mb-6"
                  >
                    <div className="bg-white p-4 rounded-[24px] border border-gray-100 shadow-sm space-y-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                          type="text" 
                          placeholder={t.search}
                          value={filterText}
                          onChange={(e) => setFilterText(e.target.value)}
                          className="w-full bg-gray-50 rounded-xl pl-10 pr-4 py-3 text-sm font-bold text-surface focus:outline-none focus:ring-2 focus:ring-teal/20"
                        />
                        {filterText && (
                          <button 
                            onClick={() => setFilterText('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-surface"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      
                      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {(['all', 'board', 'skill', 'card', 'other'] as const).map(cat => (
                          <button
                            key={cat}
                            onClick={() => setFilterCategory(cat)}
                            className={cn(
                              "px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors",
                              filterCategory === cat 
                                ? "bg-surface text-white" 
                                : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                            )}
                          >
                            {t.categories[cat]}
                          </button>
                        ))}
                      </div>

                      <div className="pt-4 border-t border-gray-50">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Sort By</p>
                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                          {(['alpha', 'type', 'recent'] as const).map(sort => (
                            <button
                              key={sort}
                              onClick={() => setSortBy(sort)}
                              className={cn(
                                "px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors",
                                sortBy === sort 
                                  ? "bg-teal text-white" 
                                  : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                              )}
                            >
                              {t.sort[sort]}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-2 gap-4">
                {otherGames.map(game => (
                  <GameCard key={game.id} game={game} isFavorite={false} toggleFavorite={toggleFavorite} />
                ))}
                {otherGames.length === 0 && favoriteGames.length === 0 && (
                  <div className="col-span-2 text-center py-10 text-gray-400 font-medium">
                    {t.noGames}
                  </div>
                )}
              </div>
            </section>
          </motion.div>
        )}

        {activeTab === 'history' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {matches.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-[32px] border border-gray-100">
                <History className="w-16 h-16 mx-auto mb-4 text-gray-200" />
                <p className="text-gray-400 font-medium">{t.noHistory}</p>
              </div>
            ) : (
              matches.map(match => {
                const game = games.find(g => g.id === match.gameTypeId);
                const winner = players.find(p => p.id === match.winnerId);
                return (
                  <Link to={`/match/${match.id}`} key={match.id} className="md-card flex items-center gap-4">
                    <div className="text-4xl bg-background w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner">
                      {game?.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-black text-surface truncate">{game?.name}</h3>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{new Date(match.date).toLocaleDateString()}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Trophy className="w-3.5 h-3.5 text-orange" />
                        <span className="text-xs font-bold text-teal">
                          {winner?.name || 'In Progress'}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-300" />
                  </Link>
                );
              })
            )}
          </motion.div>
        )}

        {activeTab === 'leaderboard' && <Leaderboard />}
        {activeTab === 'profile' && <Profile />}
      </main>
    </div>
  );
}

interface GameCardProps {
  game: GameType;
  isFavorite: boolean;
  toggleFavorite: (id: string) => void;
}

const GameCard: React.FC<GameCardProps> = ({ game, isFavorite, toggleFavorite }) => {
  return (
    <div className="md-card relative group p-6">
      <button 
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(game.id); }}
        className="absolute top-4 right-4 p-2 text-gray-200 hover:text-orange transition-colors"
      >
        <Star className={cn("w-6 h-6", isFavorite && "fill-orange text-orange")} />
      </button>
      
      <Link to={`/setup/${game.id}`} className="block">
        <div className="text-5xl mb-6 drop-shadow-sm">{game.icon}</div>
        <h3 className="font-black text-surface leading-tight mb-1 text-lg">{game.name}</h3>
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{game.category}</p>
      </Link>
    </div>
  );
}

function Leaderboard() {
  const { matches, players, games, language } = useAppStore();

  const t = {
    totalGames: language === 'fr' ? 'Total Parties' : 'Total Games',
    finished: language === 'fr' ? 'Terminées' : 'Finished',
    hallOfFame: language === 'fr' ? 'Panthéon' : 'Hall of Fame',
    minTurns: language === 'fr' ? 'Tours min' : 'Min Turns',
    highestScore: language === 'fr' ? 'Meilleur score' : 'Highest Score',
    rounds: language === 'fr' ? 'tours' : 'rounds',
    pts: language === 'fr' ? 'pts' : 'pts',
    recordHolder: language === 'fr' ? 'Détenteur' : 'Record Holder',
    bestTurn: language === 'fr' ? 'Meilleur tour' : 'Best Turn',
    player: language === 'fr' ? 'Joueur' : 'Player',
    maxLaidesBarres: language === 'fr' ? 'Max Laides Barres' : 'Max Laides Barres',
  };

  const finishedMatches = matches.filter(m => m.isFinished);

  // Calculate game-specific stats
  const gameStats = games.map(game => {
    const gameMatches = finishedMatches.filter(m => m.gameTypeId === game.id);
    
    let bestRecord: { value: number; playerName: string } | null = null;
    let bestTurn: { value: number; playerName: string } | null = null;
    let bestLaideBarre: { value: number; playerName: string } | null = null;

    if (gameMatches.length > 0) {
      if (game.scoreType === 'countdown' || game.winCondition === 'exact') {
        // Best = minimal turns to win
        let minTurns = Infinity;
        let bestPlayerId = '';
        
        gameMatches.forEach(m => {
          m.players.forEach(p => {
            if (p.rank === 1 && p.history.length < minTurns) {
              minTurns = p.history.length;
              bestPlayerId = p.playerId;
            }
          });
        });

        if (minTurns !== Infinity) {
          bestRecord = { 
            value: minTurns, 
            playerName: players.find(p => p.id === bestPlayerId)?.name || 'Unknown' 
          };
        }
      } else if (game.scoreType === 'countup') {
        // Best = highest total score
        let maxScore = -Infinity;
        let bestPlayerId = '';

        gameMatches.forEach(m => {
          m.players.forEach(p => {
            if (p.score > maxScore) {
              maxScore = p.score;
              bestPlayerId = p.playerId;
            }
          });
        });

        if (maxScore !== -Infinity) {
          bestRecord = { 
            value: maxScore, 
            playerName: players.find(p => p.id === bestPlayerId)?.name || 'Unknown' 
          };
        }
      }

      // Best Turn (highest delta in history)
      let maxTurn = -Infinity;
      let turnPlayerId = '';
      gameMatches.forEach(m => {
        m.players.forEach(p => {
          p.history.forEach(h => {
            const val = typeof h === 'object' ? h.delta : h;
            if (val > maxTurn) {
              maxTurn = val;
              turnPlayerId = p.playerId;
            }
          });
        });
      });

      if (maxTurn !== -Infinity) {
        bestTurn = { 
          value: maxTurn, 
          playerName: players.find(p => p.id === turnPlayerId)?.name || 'Unknown' 
        };
      }
      
      // Max Laides Barres
      let maxLaidesBarres = 0;
      let laideBarrePlayerId = '';
      if (game.id.startsWith('darts')) {
        gameMatches.forEach(m => {
          m.players.forEach(p => {
            if (p.stats?.laidesBarres && p.stats.laidesBarres > maxLaidesBarres) {
              maxLaidesBarres = p.stats.laidesBarres;
              laideBarrePlayerId = p.playerId;
            }
          });
        });
      }
      if (maxLaidesBarres > 0) {
        bestLaideBarre = { value: maxLaidesBarres, playerName: players.find(p => p.id === laideBarrePlayerId)?.name || 'Unknown' };
      }
    }

    return { game, bestRecord, bestTurn, bestLaideBarre };
  }).filter(s => s.bestRecord || s.bestTurn || s.bestLaideBarre);

  return (
    <div className="space-y-8 pb-24">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-teal/5 p-6 rounded-[32px] border border-teal/10">
          <p className="text-teal text-xs font-black uppercase tracking-widest mb-1">{t.totalGames}</p>
          <p className="text-4xl font-black text-surface">{matches.length}</p>
        </div>
        <div className="bg-orange/5 p-6 rounded-[32px] border border-orange/10">
          <p className="text-orange text-xs font-black uppercase tracking-widest mb-1">{t.finished}</p>
          <p className="text-4xl font-black text-surface">{finishedMatches.length}</p>
        </div>
      </div>

      <section>
        <h3 className="text-xl font-black text-surface mb-4 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-orange" /> {t.hallOfFame}
        </h3>
        <div className="space-y-4">
          {gameStats.map(({ game, bestRecord, bestTurn, bestLaideBarre }) => (
            <div key={game.id} className="md-card">
              <div className="flex items-center gap-3 mb-4 border-b border-gray-50 pb-3">
                <span className="text-3xl">{game.icon}</span>
                <h4 className="font-black text-surface">{game.name}</h4>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {bestRecord && (
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        {game.scoreType === 'countdown' ? t.minTurns : t.highestScore}
                      </p>
                      <p className="text-lg font-black text-surface">
                        {bestRecord.value} {game.scoreType === 'countdown' ? t.rounds : t.pts}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t.recordHolder}</p>
                      <p className="text-sm font-bold text-teal">{bestRecord.playerName}</p>
                    </div>
                  </div>
                )}
                
                {bestTurn && (
                  <div className="flex justify-between items-center pt-3 border-t border-gray-50">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t.bestTurn}</p>
                      <p className="text-lg font-black text-surface">+{bestTurn.value} {t.pts}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t.player}</p>
                      <p className="text-sm font-bold text-orange">{bestTurn.playerName}</p>
                    </div>
                  </div>
                )}

                {bestLaideBarre && (
                  <div className="flex justify-between items-center pt-3 border-t border-gray-50">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t.maxLaidesBarres}</p>
                      <p className="text-lg font-black text-surface">{bestLaideBarre.value}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t.player}</p>
                      <p className="text-sm font-bold text-red-500">{bestLaideBarre.playerName}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
