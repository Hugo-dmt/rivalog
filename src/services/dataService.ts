import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  query, 
  where, 
  getDocs, 
  deleteDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Match, Player } from '../store';

export const saveMatchToFirestore = async (match: Match, players: Player[]) => {
  if (!db) return;
  // Extract user IDs involved in this match
  const userIds = match.players
    .map(mp => players.find(p => p.id === mp.playerId)?.linkedUserId)
    .filter((uid): uid is string => !!uid);

  // If no users involved, maybe don't save? Or save anyway if we want local persistence synced?
  // But Firestore is mainly for user data.
  if (userIds.length === 0) return;

  const matchData = {
    ...match,
    userIds // Add userIds for querying
  };

  try {
    await setDoc(doc(db, 'matches', match.id), matchData);
  } catch (error) {
    console.error("Error saving match:", error);
  }
};

export const deleteMatchFromFirestore = async (matchId: string) => {
  if (!db) return;
  try {
    await deleteDoc(doc(db, 'matches', matchId));
  } catch (error) {
    console.error("Error deleting match:", error);
  }
};

export const fetchUserMatches = async (userId: string): Promise<Match[]> => {
  if (!db) return [];
  try {
    const q = query(collection(db, 'matches'), where('userIds', 'array-contains', userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => {
      const data = d.data();
      // Remove userIds before returning to match store type if needed, 
      // but extra fields are usually fine.
      const { userIds, ...match } = data; 
      return match as Match;
    });
  } catch (error) {
    console.error("Error fetching matches:", error);
    return [];
  }
};
