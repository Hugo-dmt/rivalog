import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { saveMatchToFirestore, deleteMatchFromFirestore } from './services/dataService';

export type User = {
  uid: string;
  email: string;
  pseudo: string;
  discriminator: string; // The 4 digits
  avatarColor: string;
  friends: string[]; // List of friend UIDs
};

export type FriendRequest = {
  id: string;
  fromUid: string;
  fromPseudo: string;
  fromDiscriminator: string;
  toUid: string;
  status: 'pending' | 'accepted' | 'rejected';
  timestamp: number;
};

export type Group = {
  id: string;
  name: string;
  ownerId: string;
  members: string[]; // List of UIDs
};

export type Player = {
  id: string;
  name: string;
  avatarColor: string;
  isGuest?: boolean; // True if local-only player
  linkedUserId?: string; // If linked to a real user
};

export type GameCategory = 'board' | 'skill' | 'card' | 'other';

export type GameType = {
  id: string;
  name: string;
  category: GameCategory;
  icon: string;
  minPlayers: number;
  maxPlayers: number;
  scoreType: 'countdown' | 'countup' | 'manual';
  defaultTargetScore?: number;
  winCondition: 'highest' | 'lowest' | 'exact';
  rules: string;
};

export type MatchPlayer = {
  playerId: string;
  score: number;
  history: any[];
  rank?: number;
  isFinished?: boolean;
  stats?: Record<string, number>;
};

export type Match = {
  id: string;
  gameTypeId: string;
  date: string;
  players: MatchPlayer[];
  isFinished: boolean;
  winnerId?: string;
  rounds: number;
};

interface AppState {
  players: Player[];
  games: GameType[];
  matches: Match[];
  favorites: string[];
  language: 'en' | 'fr';

  // Auth & Social
  user: User | null;
  friends: User[]; // Full user objects for friends
  friendRequests: FriendRequest[];
  groups: Group[];

  setUser: (user: User | null) => void;
  setFriends: (friends: User[]) => void;
  setFriendRequests: (requests: FriendRequest[]) => void;
  setGroups: (groups: Group[]) => void;
  
  addPlayer: (name: string, isGuest?: boolean, linkedUserId?: string) => void;
  toggleFavorite: (gameId: string) => void;
  startMatch: (gameTypeId: string, playerIds: string[]) => string;
  updateMatchScore: (matchId: string, playerId: string, scoreDelta: number) => void;
  setMatchScore: (matchId: string, playerId: string, score: number) => void;
  finishMatch: (matchId: string, winnerId?: string) => void;
  deleteMatch: (matchId: string) => void;
  setLanguage: (lang: 'en' | 'fr') => void;
  clearData: () => void;
  importData: (data: Partial<AppState>) => void;
}

const INITIAL_PLAYERS: Player[] = [
  { id: '1', name: 'Hugo', avatarColor: 'bg-red-500' },
  { id: '2', name: 'Julie', avatarColor: 'bg-blue-500' },
  { id: '3', name: 'Loik', avatarColor: 'bg-green-500' },
  { id: '4', name: 'Thibaut', avatarColor: 'bg-yellow-500' },
  { id: '5', name: 'Jean-X', avatarColor: 'bg-purple-500' },
  { id: '6', name: 'Lio', avatarColor: 'bg-pink-500' },
];

const INITIAL_GAMES: GameType[] = [
  { 
    id: 'darts-301', 
    name: 'Darts 301', 
    category: 'skill', 
    icon: '🎯', 
    minPlayers: 1, 
    maxPlayers: 8, 
    scoreType: 'countdown', 
    defaultTargetScore: 301, 
    winCondition: 'exact',
    rules: "### Darts 301\n- **Début** : 301 points.\n- **But** : Atteindre exactement 0.\n- **Double Out** : La dernière fléchette doit être un Double.\n- **Bust** : Si le score descend en dessous de 0, ou arrive à 1, ou arrive à 0 sans un double, le score revient à celui du début du tour."
  },
  { 
    id: 'darts-501', 
    name: 'Darts 501', 
    category: 'skill', 
    icon: '🎯', 
    minPlayers: 1, 
    maxPlayers: 8, 
    scoreType: 'countdown', 
    defaultTargetScore: 501, 
    winCondition: 'exact',
    rules: "### Darts 501\n- **Début** : 501 points.\n- **But** : Atteindre exactement 0.\n- **Double Out** : La dernière fléchette doit être un Double.\n- **Bust** : Si le score descend en dessous de 0, ou arrive à 1, ou arrive à 0 sans un double, le score revient à celui du début du tour."
  },
  { 
    id: 'petanque', 
    name: 'Pétanque', 
    category: 'skill', 
    icon: '⚪', 
    minPlayers: 2, 
    maxPlayers: 6, 
    scoreType: 'countup', 
    defaultTargetScore: 13, 
    winCondition: 'highest',
    rules: "### Pétanque\n- **But** : Arriver à 13 points.\n- **Tour** : Le joueur avec le plus petit score joue.\n- **Points** : On compte le nombre de boules plus proches du cochonnet que la meilleure boule adverse."
  },
  { 
    id: 'molkky', 
    name: 'Mölkky', 
    category: 'skill', 
    icon: '🪵', 
    minPlayers: 2, 
    maxPlayers: 12, 
    scoreType: 'countup', 
    defaultTargetScore: 50, 
    winCondition: 'exact',
    rules: "### Mölkky\n- **But** : Atteindre exactement 50 points.\n- **Dépassement** : Si > 50, le score retombe à 25.\n- **Élimination** : 3 lancers nuls consécutifs (non implémenté ici)."
  },
  { 
    id: 'carcassonne', 
    name: 'Carcassonne', 
    category: 'board', 
    icon: '🗺️', 
    minPlayers: 2, 
    maxPlayers: 5, 
    scoreType: 'countup', 
    winCondition: 'highest',
    rules: "### Carcassonne\n- **But** : Avoir le plus de points à la fin des tuiles.\n- **Points** :\n  - **Ville** : 2 pts par tuile + 2 pts par blason (1 pt si incomplète).\n  - **Route** : 1 pt par tuile.\n  - **Abbaye** : 9 pts (tuile centrale + 8 tuiles autour).\n  - **Prés** : 3 pts par ville achevée adjacente."
  },
  { 
    id: 'yaniv', 
    name: 'Yaniv', 
    category: 'card', 
    icon: '🃏', 
    minPlayers: 2, 
    maxPlayers: 5, 
    scoreType: 'countup', 
    winCondition: 'lowest',
    rules: "### Yaniv\n- **But** : Avoir le moins de points.\n- **Yaniv** : On peut appeler 'Yaniv' avec 7 points ou moins.\n- **Valeur des cartes** :\n  - As : 1 pt.\n  - Cartes 2 à 10 : valeur nominale.\n  - Têtes (V, D, R) : 10 pts.\n  - Joker : 0 pt.\n- **Coupure** : Si score = 100 ou 200, il est divisé par 2.\n- **Fin** : Le jeu s'arrête quand quelqu'un dépasse 200."
  },
  {
    id: 'chateau-combo',
    name: 'Château Combo',
    category: 'card',
    icon: '🏰',
    minPlayers: 2,
    maxPlayers: 5,
    scoreType: 'countup',
    winCondition: 'highest',
    rules: "### Château Combo\n\n**Objectif** : Constituer une grille de 9 cartes (3x3) en recrutant des personnages au Village ou au Château.\n\n**Recrutement** : Achetez une carte par tour en payant son coût en Or. Si vous ne pouvez pas payer, vous devez piocher une carte face cachée (0 PV).\n\n**Gestion** : Utilisez les Clés pour déplacer le Messager ou défausser des cartes de la pioche. L'or sert uniquement aux achats durant la partie.\n\n**Fin de partie** : Le jeu s'arrête quand tout le monde possède 9 cartes. Le score est la somme des points des cartes + les bonus de clés.\n\n**Détails du Scoring (Révisé)** :\n\n- **Cartes Personnages** : Additionnez les points (boucliers) de vos 9 cartes.\n- **Clés restantes** : Chaque clé rapporte 1 point de victoire.\n- **Or restant** : 0 point (L'or n'est pas converti en points).\n\n**Total final** = Somme des cartes + Clés."
  },
  {
    id: 'kingdomino',
    name: 'Kingdomino',
    category: 'board',
    icon: '👑',
    minPlayers: 2,
    maxPlayers: 4,
    scoreType: 'countup',
    winCondition: 'highest',
    rules: "### Kingdomino\n\n**Draft & Ordre** : À chaque tour, choisissez un domino dans la ligne ; plus le domino est \"fort\" (et donc avantageux), plus vous jouerez tard lors du tour suivant.\n\n**Placement** : Connectez votre domino à votre château ou à un terrain de type identique dans une zone maximale de 5x5 cases (7x7 à deux joueurs).\n\n**Calcul des points** : Pour chaque domaine (groupe de cases adjacentes de même type), multipliez le nombre de cases par le nombre de couronnes présentes sur ces cases.\n\n**Bonus (Optionnel)** : Accordez 10 points supplémentaires si le château est parfaitement au centre et 5 points si le royaume est complet (aucune case vide).\n\n**Fin de partie** : Le gagnant est celui qui totalise le plus grand nombre de points une fois que tous les dominos ont été posés."
  },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      players: INITIAL_PLAYERS,
      games: INITIAL_GAMES,
      matches: [],
      favorites: [],
      language: 'en',
      
      user: null,
      friends: [],
      friendRequests: [],
      groups: [],

      setUser: (user) => set({ user }),
      setFriends: (friends) => set({ friends }),
      setFriendRequests: (requests) => set({ friendRequests: requests }),
      setGroups: (groups) => set({ groups }),

      addPlayer: (name, isGuest = true, linkedUserId) => set((state) => ({
        players: [...state.players, { 
          id: linkedUserId || uuidv4(), 
          name, 
          avatarColor: `bg-${['red','blue','green','yellow','purple','pink','indigo','orange'][Math.floor(Math.random()*8)]}-500`,
          isGuest,
          linkedUserId
        }]
      })),

      toggleFavorite: (gameId) => set((state) => ({
        favorites: state.favorites.includes(gameId)
          ? state.favorites.filter(id => id !== gameId)
          : [...state.favorites, gameId]
      })),

      startMatch: (gameTypeId, playerIds) => {
        const game = get().games.find(g => g.id === gameTypeId);
        const matchId = uuidv4();
        const initialScore = game?.scoreType === 'countdown' ? (game.defaultTargetScore || 0) : 0;

        const newMatch: Match = {
          id: matchId,
          gameTypeId,
          date: new Date().toISOString(),
          players: playerIds.map(pid => ({
            playerId: pid,
            score: initialScore,
            history: []
          })),
          isFinished: false,
          rounds: 0
        };

        set(state => ({ matches: [newMatch, ...state.matches] }));
        saveMatchToFirestore(newMatch, get().players);
        return matchId;
      },

      updateMatchScore: (matchId, playerId, scoreDelta) => set(state => {
        const matchIndex = state.matches.findIndex(m => m.id === matchId);
        if (matchIndex === -1) return {};

        const match = { ...state.matches[matchIndex] };
        const playerIndex = match.players.findIndex(p => p.playerId === playerId);
        if (playerIndex === -1) return {};

        const player = { ...match.players[playerIndex] };
        if (player.isFinished) return {};

        const game = state.games.find(g => g.id === match.gameTypeId);
        
        // Calculate new score
        let newScore = game?.scoreType === 'countdown' 
          ? player.score - scoreDelta 
          : player.score + scoreDelta;

        let isLaideBarre = false;
        let isEliminated = false;
        let historyEntry: any = scoreDelta;

        // Darts logic: Bust (but automatic win if 0)
        if (game?.id.startsWith('darts')) {
          const isBust = newScore < 0 || newScore === 1;
          if (newScore < 0) {
            isLaideBarre = true;
            historyEntry = { delta: scoreDelta, label: 'LAIDE BARRE !' };
            player.stats = { ...player.stats, laidesBarres: (player.stats?.laidesBarres || 0) + 1 };
          }
          if (isBust) {
            newScore = player.score; // Revert to start of turn
          }
        }

        // Mölkky logic: if > 50, reset to 25
        if (game?.id === 'molkky') {
          if (newScore > 50) {
            newScore = 25;
          }
          if (scoreDelta === 0) {
            historyEntry = { delta: 0, label: 'Nul' };
            let consecutiveZeroes = 1; // current one
            for (let i = player.history.length - 1; i >= 0; i--) {
              const h = player.history[i];
              const val = typeof h === 'object' ? h.delta : h;
              if (val === 0) consecutiveZeroes++;
              else break;
            }
            if (consecutiveZeroes >= 3) {
              isEliminated = true;
            }
          }
        }

        // Yaniv logic
        if (game?.id === 'yaniv') {
          if (newScore === 100) newScore = 50;
          else if (newScore === 200) newScore = 100;
        }

        player.score = newScore;
        player.history = [...player.history, historyEntry];
        
        const newPlayers = [...match.players];
        newPlayers[playerIndex] = player;

        // Check if player finished
        let playerFinished = false;
        if (game?.winCondition === 'exact' && game.defaultTargetScore !== undefined) {
          if (game.scoreType === 'countup' && newScore === game.defaultTargetScore) playerFinished = true;
          if (game.scoreType === 'countdown' && newScore === 0) playerFinished = true;
        } else if (game?.id === 'petanque' && newScore >= 13) {
          playerFinished = true;
        } else if (game?.id === 'yaniv' && newScore > 200) {
          // Yaniv ends for everyone when someone crosses 200
          const sortedPlayers = [...newPlayers].sort((a, b) => a.score - b.score);
          sortedPlayers.forEach((p, idx) => {
            const pIdx = newPlayers.findIndex(np => np.playerId === p.playerId);
            newPlayers[pIdx] = { ...newPlayers[pIdx], isFinished: true, rank: idx + 1 };
          });
          return {
            matches: [
              ...state.matches.slice(0, matchIndex),
              { ...match, players: newPlayers, isFinished: true, winnerId: sortedPlayers[0].playerId },
              ...state.matches.slice(matchIndex + 1)
            ]
          };
        }

        if (isEliminated) {
          const finishedCount = newPlayers.filter(p => p.isFinished).length;
          player.isFinished = true;
          player.rank = newPlayers.length - finishedCount; // Worst available rank
          newPlayers[playerIndex] = player;
        } else if (playerFinished) {
          const finishedCount = newPlayers.filter(p => p.isFinished).length;
          player.isFinished = true;
          player.rank = finishedCount + 1;
          newPlayers[playerIndex] = player;
        }

        // Check if match should end
        const activePlayers = newPlayers.filter(p => !p.isFinished);
        let matchFinished = activePlayers.length < 2 && newPlayers.length > 1;
        // Special case for single player
        if (newPlayers.length === 1 && player.isFinished) matchFinished = true;

        if (matchFinished) {
          // Rank remaining players
          const remaining = newPlayers
            .filter(p => !p.isFinished)
            .sort((a, b) => {
              if (game?.winCondition === 'highest') return b.score - a.score;
              if (game?.winCondition === 'lowest') return a.score - b.score;
              // For exact, distance to target
              const target = game?.scoreType === 'countdown' ? 0 : (game?.defaultTargetScore || 0);
              return Math.abs(a.score - target) - Math.abs(b.score - target);
            });
          
          const usedRanks = newPlayers.map(p => p.rank).filter(r => r !== undefined) as number[];
          let currentRank = 1;
          
          remaining.forEach((p) => {
            while (usedRanks.includes(currentRank)) currentRank++;
            const pIdx = newPlayers.findIndex(np => np.playerId === p.playerId);
            newPlayers[pIdx] = { ...newPlayers[pIdx], isFinished: true, rank: currentRank };
            usedRanks.push(currentRank);
          });
        }

        const winner = newPlayers.find(p => p.rank === 1);

        const updatedMatch = {
          ...match,
          players: newPlayers,
          isFinished: matchFinished || match.isFinished,
          winnerId: winner?.playerId || match.winnerId
        };

        saveMatchToFirestore(updatedMatch, get().players);

        return {
          matches: [
            ...state.matches.slice(0, matchIndex),
            updatedMatch,
            ...state.matches.slice(matchIndex + 1)
          ]
        };
      }),

      setMatchScore: (matchId, playerId, score) => set(state => {
         // Direct set (useful for manual edits or simple games)
         const matchIndex = state.matches.findIndex(m => m.id === matchId);
         if (matchIndex === -1) return {};
         
         const match = { ...state.matches[matchIndex] };
         const playerIndex = match.players.findIndex(p => p.playerId === playerId);
         if (playerIndex === -1) return {};

         const newPlayers = [...match.players];
         newPlayers[playerIndex] = { ...newPlayers[playerIndex], score };
         
         const updatedMatch = { ...match, players: newPlayers };
         saveMatchToFirestore(updatedMatch, get().players);

         return {
            matches: [
              ...state.matches.slice(0, matchIndex),
              updatedMatch,
              ...state.matches.slice(matchIndex + 1)
            ]
         };
      }),

      finishMatch: (matchId, winnerId) => set(state => {
        const matchIndex = state.matches.findIndex(m => m.id === matchId);
        if (matchIndex === -1) return {};
        
        const match = { ...state.matches[matchIndex] };
        const game = state.games.find(g => g.id === match.gameTypeId);
        const newPlayers = [...match.players];

        // Rank all players who aren't finished
        const remaining = newPlayers
          .filter(p => !p.isFinished)
          .sort((a, b) => {
            if (game?.winCondition === 'highest') return b.score - a.score;
            if (game?.winCondition === 'lowest') return a.score - b.score;
            const target = game?.scoreType === 'countdown' ? 0 : (game?.defaultTargetScore || 0);
            return Math.abs(a.score - target) - Math.abs(b.score - target);
          });
        
        const nextRank = newPlayers.filter(p => p.isFinished).length + 1;
        remaining.forEach((p, idx) => {
          const pIdx = newPlayers.findIndex(np => np.playerId === p.playerId);
          newPlayers[pIdx] = { ...newPlayers[pIdx], isFinished: true, rank: nextRank + idx };
        });

        const winner = newPlayers.find(p => p.rank === 1);

        const updatedMatch = { 
          ...match, 
          isFinished: true, 
          winnerId: winnerId || winner?.playerId,
          players: newPlayers
        };

        saveMatchToFirestore(updatedMatch, get().players);

        return {
          matches: [
            ...state.matches.slice(0, matchIndex),
            updatedMatch,
            ...state.matches.slice(matchIndex + 1)
          ]
        };
      }),

      deleteMatch: (matchId) => {
        deleteMatchFromFirestore(matchId);
        set(state => ({
          matches: state.matches.filter(m => m.id !== matchId)
        }));
      },

      setLanguage: (lang) => set({ language: lang }),

      clearData: () => set({ matches: [], favorites: [] }),

      importData: (data) => set((state) => ({
        ...state,
        ...data,
        // Ensure we don't overwrite games if not provided or if we want to keep defaults
        games: data.games || state.games,
        players: data.players || state.players,
        matches: data.matches || state.matches,
        favorites: data.favorites || state.favorites,
        language: data.language || state.language,
      })),
    }),
    {
      name: 'scorekeeper-storage',
      version: 4,
      migrate: (persistedState: any, version) => {
        let state = persistedState;
        
        // Migration 0 -> 1 (Add missing games)
        if (version < 1) {
          const oldGames = state.games || [];
          const mergedGames = [...oldGames];
          
          // Add any new games from INITIAL_GAMES that aren't in the persisted state
          INITIAL_GAMES.forEach(game => {
            if (!mergedGames.find((g: any) => g.id === game.id)) {
              mergedGames.push(game);
            }
          });
          
          state = { ...state, games: mergedGames };
        }

        // Migration 1 -> 2 (Update Chateau Combo rules)
        if (version < 2) {
          const games = state.games.map((g: any) => {
            if (g.id === 'chateau-combo') {
              return INITIAL_GAMES.find(ig => ig.id === 'chateau-combo');
            }
            return g;
          });
          state = { ...state, games };
        }

        // Migration 2 -> 3 (Add Kingdomino)
        if (version < 3) {
          const oldGames = state.games || [];
          const mergedGames = [...oldGames];
          
          // Add Kingdomino if missing
          const kingdomino = INITIAL_GAMES.find(g => g.id === 'kingdomino');
          if (kingdomino && !mergedGames.find((g: any) => g.id === 'kingdomino')) {
            mergedGames.push(kingdomino);
          }
          
          state = { ...state, games: mergedGames };
        }

        // Migration 3 -> 4 (Update Carcassonne icon)
        if (version < 4) {
          const games = state.games.map((g: any) => {
            if (g.id === 'carcassonne') {
              return { ...g, icon: '🗺️' };
            }
            return g;
          });
          state = { ...state, games };
        }
        
        return state;
      },
    }
  )
);
