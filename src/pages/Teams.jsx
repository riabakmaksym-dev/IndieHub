import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import TeamCard from '../components/TeamCard';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../hooks/useAuth';
import { useJoinTeam, isUserInTeam } from '../hooks/useJoinTeam';
import { api } from '../services/api';
import styles from './Teams.module.css';

export const Teams = () => {
  const { data: teams, loading, error, refetch } = useFetch(api.getTeams);
  const { user } = useAuth();
  const { joiningTeamId, joinAlert, setJoinAlert, joinTeam } = useJoinTeam(refetch);
  const [activeTab, setActiveTab] = useState('my');

  const myTeams = useMemo(() => {
    if (!teams) return [];
    return teams.filter((team) => isUserInTeam(team, user));
  }, [teams, user]);

  const displayedTeams = activeTab === 'my' ? myTeams : (teams || []);

  return (
    <div className={styles.container}>
      <div className={styles.topRow}>
        <h1 className={styles.title}>
          {activeTab === 'my' ? 'Мої команди' : 'Усі команди'}
        </h1>

        <div className={styles.tabs}>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'my' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('my')}
          >
            Мої команди ({myTeams.length})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'all' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('all')}
          >
            Усі команди ({teams ? teams.length : 0})
          </button>
        </div>
      </div>

      {joinAlert && (
        <div className={styles.alertSuccess}>
          <span>{joinAlert}</span>
          <button
            type="button"
            onClick={() => setJoinAlert('')}
            className={styles.alertClose}
          >
            ✕
          </button>
        </div>
      )}

      {loading && <div className={styles.statusMessage}>Завантаження списку команд...</div>}
      {error && <div className={styles.errorMessage}>Помилка завантаження: {error}</div>}

      {!loading && !error && displayedTeams.length === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.emptyText}>
            {activeTab === 'my'
              ? 'Ви ще не створили власну команду та не вступили в жодну команду.'
              : 'Наразі команд не знайдено.'}
          </p>
          <div className={styles.emptyActions}>
            <Link to="/create-team" className={styles.primaryBtn}>
              + Створити команду
            </Link>
            {activeTab === 'my' && (
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setActiveTab('all')}
              >
                Переглянути всі команди
              </button>
            )}
          </div>
        </div>
      )}

      <div className={styles.grid}>
        {displayedTeams.map((team) => (
          <TeamCard
            key={team.id}
            id={team.id}
            title={team.title}
            category={team.category}
            description={team.description}
            neededRole={team.neededRole}
            membersCount={team.membersCount}
            status={team.status}
            onJoin={() => joinTeam(team)}
            isJoined={isUserInTeam(team, user)}
            isJoining={joiningTeamId === team.id}
          />
        ))}
      </div>
    </div>
  );
};

export default Teams;
