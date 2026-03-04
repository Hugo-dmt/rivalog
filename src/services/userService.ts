import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc, 
  arrayUnion, 
  arrayRemove, 
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { User, FriendRequest, Group } from '../store';

// --- User Profile ---

export const createProfile = async (uid: string, email: string, pseudo: string) => {
  if (!db) return;
  const discriminator = Math.floor(1000 + Math.random() * 9000).toString();
  const avatarColor = `bg-${['red','blue','green','yellow','purple','pink','indigo','orange'][Math.floor(Math.random()*8)]}-500`;
  
  const user: User = {
    uid,
    email,
    pseudo,
    discriminator,
    avatarColor,
    friends: []
  };

  await setDoc(doc(db, 'users', uid), user);
  return user;
};

export const getUserProfile = async (uid: string): Promise<User | null> => {
  if (!db) return null;
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as User;
  }
  return null;
};

// --- Friends ---

export const sendFriendRequest = async (fromUser: User, targetPseudoTag: string) => {
  if (!db) return;
  const [pseudo, discriminator] = targetPseudoTag.split('#');
  if (!pseudo || !discriminator) throw new Error('Invalid format. Use Pseudo#1234');

  if (fromUser.pseudo === pseudo && fromUser.discriminator === discriminator) {
    throw new Error('You cannot add yourself.');
  }

  const q = query(
    collection(db, 'users'), 
    where('pseudo', '==', pseudo), 
    where('discriminator', '==', discriminator)
  );
  
  const querySnapshot = await getDocs(q);
  if (querySnapshot.empty) throw new Error('User not found.');

  const targetUser = querySnapshot.docs[0].data() as User;

  // Check if already friends
  if (fromUser.friends.includes(targetUser.uid)) {
    throw new Error('Already friends.');
  }

  // Check if request already exists
  const existingQ = query(
    collection(db, 'friendRequests'),
    where('fromUid', '==', fromUser.uid),
    where('toUid', '==', targetUser.uid)
  );
  const existingSnap = await getDocs(existingQ);
  if (!existingSnap.empty) throw new Error('Request already sent.');

  await addDoc(collection(db, 'friendRequests'), {
    fromUid: fromUser.uid,
    fromPseudo: fromUser.pseudo,
    fromDiscriminator: fromUser.discriminator,
    toUid: targetUser.uid,
    status: 'pending',
    timestamp: Date.now()
  });
};

export const acceptFriendRequest = async (requestId: string, fromUid: string, toUid: string) => {
  if (!db) return;
  // Add to both friends lists
  await updateDoc(doc(db, 'users', fromUid), {
    friends: arrayUnion(toUid)
  });
  await updateDoc(doc(db, 'users', toUid), {
    friends: arrayUnion(fromUid)
  });

  // Delete request
  await deleteDoc(doc(db, 'friendRequests', requestId));
};

export const rejectFriendRequest = async (requestId: string) => {
  if (!db) return;
  await deleteDoc(doc(db, 'friendRequests', requestId));
};

// --- Groups ---

export const createGroup = async (name: string, ownerUid: string, memberUids: string[]) => {
  if (!db) return;
  const groupRef = await addDoc(collection(db, 'groups'), {
    name,
    ownerId: ownerUid,
    members: [ownerUid, ...memberUids]
  });
  return { id: groupRef.id, name, ownerId: ownerUid, members: [ownerUid, ...memberUids] };
};

export const getUsers = async (uids: string[]): Promise<User[]> => {
  if (!db || uids.length === 0) return [];
  // Firestore 'in' query is limited to 10 (or 30). For safety, let's fetch individually or in batches.
  // For now, simple Promise.all
  const promises = uids.map(uid => getDoc(doc(db, 'users', uid)));
  const snapshots = await Promise.all(promises);
  return snapshots.filter(s => s.exists()).map(s => s.data() as User);
};

// --- Listeners ---

export const subscribeToUser = (uid: string, callback: (user: User | null) => void) => {
  if (!db) return () => {};
  return onSnapshot(doc(db, 'users', uid), (doc) => {
    if (doc.exists()) callback(doc.data() as User);
    else callback(null);
  });
};

export const subscribeToFriendRequests = (uid: string, callback: (reqs: FriendRequest[]) => void) => {
  if (!db) return () => {};
  const q = query(collection(db, 'friendRequests'), where('toUid', '==', uid));
  return onSnapshot(q, (snapshot) => {
    const reqs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as FriendRequest));
    callback(reqs);
  });
};

export const subscribeToGroups = (uid: string, callback: (groups: Group[]) => void) => {
  if (!db) return () => {};
  const q = query(collection(db, 'groups'), where('members', 'array-contains', uid));
  return onSnapshot(q, (snapshot) => {
    const groups = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Group));
    callback(groups);
  });
};
