import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAppStore } from '../store';
import { createProfile, subscribeToUser, subscribeToFriendRequests, subscribeToGroups, getUsers } from './userService';
import { fetchUserMatches } from './dataService';

const auth = getAuth();
const googleProvider = new GoogleAuthProvider();

let unsubscribeUser: (() => void) | null = null;
let unsubscribeRequests: (() => void) | null = null;
let unsubscribeGroups: (() => void) | null = null;

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Check if profile exists
    const docRef = doc(db, 'users', user.uid);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      // Create profile with default pseudo from email
      await createProfile(user.uid, user.email || '', user.displayName || 'User');
    }
  } catch (error) {
    console.error("Google Login Error", error);
    throw error;
  }
};

export const registerWithEmail = async (email: string, password: string, pseudo: string) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await createProfile(result.user.uid, email, pseudo);
  } catch (error) {
    console.error("Registration Error", error);
    throw error;
  }
};

export const loginWithEmail = async (email: string, password: string) => {
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    console.error("Login Error", error);
    throw error;
  }
};

export const logout = async () => {
  await signOut(auth);
  useAppStore.getState().setUser(null);
};

// Auth Listener
export const initAuthListener = () => {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      // Subscribe to user profile
      unsubscribeUser = subscribeToUser(user.uid, async (userData) => {
        useAppStore.getState().setUser(userData);
        
        if (userData) {
          // 1. Sync User -> Player
          const state = useAppStore.getState();
          const existingPlayer = state.players.find(p => p.linkedUserId === userData.uid);
          
          if (!existingPlayer) {
            state.addPlayer(userData.pseudo, false, userData.uid);
          }

          // 2. Sync Friends -> Players
          if (userData.friends && userData.friends.length > 0) {
            const friendUsers = await getUsers(userData.friends);
            useAppStore.getState().setFriends(friendUsers);
            
            // Add friends as players if not exist
            friendUsers.forEach(friend => {
              const currentState = useAppStore.getState();
              const friendPlayer = currentState.players.find(p => p.linkedUserId === friend.uid);
              if (!friendPlayer) {
                currentState.addPlayer(friend.pseudo, false, friend.uid);
              }
            });
          }

          // 3. Load Matches
          const userMatches = await fetchUserMatches(userData.uid);
          if (userMatches.length > 0) {
            const currentMatches = useAppStore.getState().matches;
            // Only add matches that don't exist locally
            const newMatches = userMatches.filter(um => !currentMatches.find(cm => cm.id === um.id));
            
            if (newMatches.length > 0) {
              useAppStore.getState().importData({
                matches: [...currentMatches, ...newMatches]
              });
            }
          }
        }
      });

      // Subscribe to friend requests
      unsubscribeRequests = subscribeToFriendRequests(user.uid, (reqs) => {
        useAppStore.getState().setFriendRequests(reqs);
      });

      // Subscribe to groups
      unsubscribeGroups = subscribeToGroups(user.uid, (groups) => {
        useAppStore.getState().setGroups(groups);
      });

    } else {
      useAppStore.getState().setUser(null);
      useAppStore.getState().setFriendRequests([]);
      useAppStore.getState().setGroups([]);
      useAppStore.getState().setFriends([]);
      
      if (unsubscribeUser) unsubscribeUser();
      if (unsubscribeRequests) unsubscribeRequests();
      if (unsubscribeGroups) unsubscribeGroups();
    }
  });
};
