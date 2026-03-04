import React, { useState } from 'react';
import { useAppStore } from '../store';
import { sendFriendRequest, acceptFriendRequest, rejectFriendRequest, createGroup } from '../services/userService';
import { updatePseudo } from '../services/authService';
import { motion } from 'motion/react';
import { UserPlus, Check, X, Users, Plus, Edit2 } from 'lucide-react';

export default function Profile() {
  const { user, friends, friendRequests, groups, language } = useAppStore();
  const [friendInput, setFriendInput] = useState('');
  const [groupName, setGroupName] = useState('');
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [isEditingPseudo, setIsEditingPseudo] = useState(false);
  const [newPseudo, setNewPseudo] = useState(user?.pseudo || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const t = {
    addFriend: language === 'fr' ? 'Ajouter un ami' : 'Add Friend',
    placeholder: language === 'fr' ? 'Pseudo#1234' : 'Pseudo#1234',
    send: language === 'fr' ? 'Envoyer' : 'Send',
    requests: language === 'fr' ? 'Demandes' : 'Requests',
    friends: language === 'fr' ? 'Amis' : 'Friends',
    groups: language === 'fr' ? 'Groupes' : 'Groups',
    createGroup: language === 'fr' ? 'Créer un groupe' : 'Create Group',
    groupName: language === 'fr' ? 'Nom du groupe' : 'Group Name',
    selectFriends: language === 'fr' ? 'Sélectionner des amis' : 'Select Friends',
    create: language === 'fr' ? 'Créer' : 'Create',
    cancel: language === 'fr' ? 'Annuler' : 'Cancel',
    editPseudo: language === 'fr' ? 'Modifier le pseudo' : 'Edit Pseudo',
    save: language === 'fr' ? 'Enregistrer' : 'Save',
  };

  const handleUpdatePseudo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newPseudo || newPseudo === user.pseudo) {
      setIsEditingPseudo(false);
      return;
    }
    try {
      await updatePseudo(user.uid, newPseudo);
      setIsEditingPseudo(false);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!user) return;

    try {
      await sendFriendRequest(user, friendInput);
      setSuccess('Request sent!');
      setFriendInput('');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !groupName) return;
    
    try {
      await createGroup(groupName, user.uid, selectedFriends);
      setShowCreateGroup(false);
      setGroupName('');
      setSelectedFriends([]);
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-8">
      {/* User Info & Pseudo Edit */}
      <section className="bg-surface text-white p-6 rounded-[32px] shadow-lg">
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-2xl ${user.avatarColor} flex items-center justify-center text-2xl font-black shadow-inner`}>
            {user.pseudo.substring(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            {isEditingPseudo ? (
              <form onSubmit={handleUpdatePseudo} className="flex gap-2">
                <input
                  type="text"
                  value={newPseudo}
                  onChange={e => setNewPseudo(e.target.value)}
                  className="bg-white/10 rounded-xl px-3 py-1 font-bold text-white focus:outline-none focus:ring-2 focus:ring-teal/50 w-full"
                  autoFocus
                />
                <button type="submit" className="bg-teal p-2 rounded-xl">
                  <Check className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black truncate">{user.pseudo}</h2>
                <button onClick={() => { setNewPseudo(user.pseudo); setIsEditingPseudo(true); }} className="p-1 text-white/40 hover:text-white transition-colors">
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            )}
            <p className="text-teal font-mono font-bold tracking-wider opacity-80">#{user.discriminator}</p>
          </div>
        </div>
      </section>

      {/* Add Friend */}
      <section className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-teal" /> {t.addFriend}
        </h3>
        <form onSubmit={handleAddFriend} className="flex gap-2">
          <input
            type="text"
            placeholder={t.placeholder}
            value={friendInput}
            onChange={e => setFriendInput(e.target.value)}
            className="flex-1 bg-gray-50 rounded-xl px-4 py-2 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-teal/20"
          />
          <button type="submit" className="bg-teal text-white px-4 py-2 rounded-xl font-bold text-sm">
            {t.send}
          </button>
        </form>
        {error && <p className="text-red-500 text-xs mt-2 font-bold">{error}</p>}
        {success && <p className="text-teal text-xs mt-2 font-bold">{success}</p>}
      </section>

      {/* Friend Requests */}
      {friendRequests.length > 0 && (
        <section>
          <h3 className="font-bold text-gray-400 text-xs uppercase tracking-widest mb-3">{t.requests}</h3>
          <div className="space-y-2">
            {friendRequests.map(req => (
              <div key={req.id} className="bg-white p-4 rounded-2xl flex justify-between items-center shadow-sm border border-gray-100">
                <div>
                  <p className="font-bold text-surface">{req.fromPseudo}</p>
                  <p className="text-xs text-gray-400">#{req.fromDiscriminator}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => acceptFriendRequest(req.id, req.fromUid, req.toUid)}
                    className="p-2 bg-teal/10 text-teal rounded-full hover:bg-teal/20"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => rejectFriendRequest(req.id)}
                    className="p-2 bg-red-50 text-red-500 rounded-full hover:bg-red-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Friends List */}
      <section>
        <h3 className="font-bold text-gray-400 text-xs uppercase tracking-widest mb-3">{t.friends} ({friends.length})</h3>
        {friends.length === 0 ? (
          <p className="text-gray-400 text-sm italic">No friends yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {friends.map(friend => (
              <div key={friend.uid} className="bg-white p-3 rounded-2xl border border-gray-100 flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full ${friend.avatarColor} flex items-center justify-center text-white text-xs font-bold`}>
                  {friend.pseudo.substring(0, 2)}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{friend.pseudo}</p>
                  <p className="text-[10px] text-gray-400">#{friend.discriminator}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Groups */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-gray-400 text-xs uppercase tracking-widest">{t.groups}</h3>
          <button 
            onClick={() => setShowCreateGroup(true)}
            className="p-1.5 bg-gray-100 rounded-full text-gray-500 hover:bg-teal hover:text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {showCreateGroup && (
          <div className="bg-white p-4 rounded-2xl shadow-lg border border-gray-100 mb-4">
            <h4 className="font-bold mb-3">{t.createGroup}</h4>
            <form onSubmit={handleCreateGroup} className="space-y-3">
              <input
                type="text"
                placeholder={t.groupName}
                value={groupName}
                onChange={e => setGroupName(e.target.value)}
                className="w-full bg-gray-50 rounded-xl px-3 py-2 text-sm font-bold"
                required
              />
              
              <div className="max-h-32 overflow-y-auto space-y-1">
                <p className="text-xs text-gray-400 uppercase font-bold mb-1">{t.selectFriends}</p>
                {friends.map(friend => (
                  <label key={friend.uid} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                    <input 
                      type="checkbox"
                      checked={selectedFriends.includes(friend.uid)}
                      onChange={e => {
                        if (e.target.checked) setSelectedFriends([...selectedFriends, friend.uid]);
                        else setSelectedFriends(selectedFriends.filter(id => id !== friend.uid));
                      }}
                      className="rounded text-teal focus:ring-teal"
                    />
                    <span className="text-sm font-medium">{friend.pseudo}</span>
                  </label>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowCreateGroup(false)} className="flex-1 py-2 bg-gray-100 rounded-xl text-xs font-bold text-gray-500">
                  {t.cancel}
                </button>
                <button type="submit" className="flex-1 py-2 bg-teal text-white rounded-xl text-xs font-bold">
                  {t.create}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="space-y-2">
          {groups.map(group => (
            <div key={group.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-orange/10 p-2 rounded-xl text-orange">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-surface">{group.name}</p>
                  <p className="text-xs text-gray-400">{group.members.length} members</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
