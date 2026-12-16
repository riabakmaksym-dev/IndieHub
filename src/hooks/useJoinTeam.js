import { useState } from 'react';
import { useAuth } from './useAuth';
import { api } from '../services/api';

export const isUserInTeam = (team, user) => {
  if (!team || !user) return false;
  if (team.ownerId === user.id || team.authorName === user.username) return true;
  const uname = user.username?.toLowerCase();
  return Array.isArray(team.members) && team.members.some(
    (m) =>
      (m.username && m.username.toLowerCase() === uname) ||
      (m.name && m.name.toLowerCase() === uname)
  );
};

export const useJoinTeam = (onJoined) => {
  const { user } = useAuth();
  const [joiningTeamId, setJoiningTeamId] = useState(null);
  const [joinAlert, setJoinAlert] = useState('');

  const joinTeam = async (team) => {
    if (!user || !team) return;
    setJoiningTeamId(team.id);
    try {
      await api.addTeamMember(team.id, {
        name: user.username,
        username: user.username,
        role: user.role || team.neededRole || 'Учасник команди',
        initials: user.username.slice(0, 2).toUpperCase()
      });
      if (onJoined) {
        await onJoined();
      }
      setJoinAlert(`✓ Ви успішно вступили до команди "${team.title}"!`);
      setTimeout(() => setJoinAlert(''), 5000);
    } catch (err) {
      alert(err.message || 'Помилка при вступі до команди');
    } finally {
      setJoiningTeamId(null);
    }
  };

  return { joiningTeamId, joinAlert, setJoinAlert, joinTeam };
};

export default useJoinTeam;
