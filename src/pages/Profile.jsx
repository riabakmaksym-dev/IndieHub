import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import styles from './Profile.module.css';

export const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [bio, setBio] = useState(user?.bio || '');
  const [role, setRole] = useState(user?.role || 'Програміст');
  const [skills, setSkills] = useState(user?.skills || ['Розробка', 'Unity']);
  const [newSkill, setNewSkill] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [isPublishedAsSpec, setIsPublishedAsSpec] = useState(false);
  const [isPublishingSpec, setIsPublishingSpec] = useState(false);
  const [userTeams, setUserTeams] = useState([]);
  const [loadingTeams, setLoadingTeams] = useState(true);

  useEffect(() => {
    if (user) {
      api.getTeams().then((allTeams) => {
        const myTeams = (allTeams || []).filter((t) => {
          const isOwner = t.ownerId === user.id || t.authorName === user.username;
          const isMember = Array.isArray(t.members) && t.members.some(
            (m) => (m.username && m.username.toLowerCase() === user.username.toLowerCase()) ||
                   (m.name && m.name.toLowerCase() === user.username.toLowerCase())
          );
          return isOwner || isMember;
        });
        setUserTeams(myTeams);
        setLoadingTeams(false);
      });

      api.getDevelopers().then((devs) => {
        const isFound = (devs || []).some(
          (d) => (d.userId && d.userId === user.id) ||
                 (d.username && d.username.toLowerCase() === `@${user.username.toLowerCase()}`) ||
                 (d.username && d.username.toLowerCase() === user.username.toLowerCase())
        );
        setIsPublishedAsSpec(isFound);
      });
    }
  }, [user]);

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await updateProfile({ bio, role, skills });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch {
      alert('Помилка при збереженні профілю');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublishAsSpecialist = async () => {
    if (!user) return;
    setIsPublishingSpec(true);
    try {
      await api.registerDeveloper({
        name: user.username,
        username: user.username,
        role,
        roles: [role],
        skills: skills.length ? skills : ['Unity', 'C#'],
        availability: 'Вільний',
        bio: bio || 'Спеціаліст платформи IndieHub',
        userId: user.id
      });
      setIsPublishedAsSpec(true);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch {
      alert('Помилка при публікації анкети');
    } finally {
      setIsPublishingSpec(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.topBadge}>+ IndieHub</div>

      <div className={styles.card}>
        <span className={styles.badge}>ВАШ ПРОФІЛЬ</span>
        <h1 className={styles.title}>Налаштування профілю</h1>
        <p className={styles.subtitle}>Розкажіть спільноті трохи про себе, {user?.username}.</p>

        {isSaved && (
          <div className={styles.successAlert}>
            ✓ Дані профілю успішно збережено!
          </div>
        )}

        <div className={styles.avatarSection}>
          <div className={styles.avatarCircle}>
            {user?.username ? user.username.slice(0, 2).toUpperCase() : '👤'}
          </div>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div>
            <label className={styles.label}>Про себе</label>
            <textarea
              className={styles.textarea}
              placeholder="Розкажіть про свій досвід, інтереси та ідеї..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div>
            <label className={styles.label}>Навички</label>
            <div className={styles.skillsContainer}>
              {skills.map((s) => (
                <span
                  key={s}
                  className={styles.skillPill}
                  onClick={() => handleRemoveSkill(s)}
                  title="Натисніть для видалення"
                >
                  {s} ✕
                </span>
              ))}
            </div>

            <div className={styles.skillAddRow}>
              <input
                type="text"
                placeholder="Нова навичка..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                className={styles.skillInput}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
              />
              <button
                type="button"
                className={styles.addBtn}
                onClick={handleAddSkill}
              >
                + Додати
              </button>
            </div>
          </div>

          <div>
            <label className={styles.label}>Основна роль</label>
            <select
              className={styles.select}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="Програміст">Програміст</option>
              <option value="2D-художник">2D-художник</option>
              <option value="3D-художник">3D-художник</option>
              <option value="Геймдизайнер">Геймдизайнер</option>
              <option value="Саунд-дизайнер">Саунд-дизайнер</option>
              <option value="Тестувальник">Тестувальник</option>
            </select>
          </div>

          <div className={styles.specSection}>
            <div className={styles.specSectionHeader}>
              <span className={styles.specTitle}>Статус у каталозі спеціалістів</span>
              {isPublishedAsSpec && <span className={styles.specBadge}>Опубліковано</span>}
            </div>
            <p className={styles.specDesc}>
              {isPublishedAsSpec
                ? 'Ваша анкета опублікована у вкладці «Знайти учасників». Інші розробники можуть бачити ваш стек та надсилати запрошення до своїх ігор.'
                : 'Опублікуйте свій профіль у розділі спеціалістів, щоб творці інді-ігор могли знайти вас та запросити до своєї команди.'}
            </p>
            <button
              type="button"
              className={styles.specPublishBtn}
              onClick={handlePublishAsSpecialist}
              disabled={isPublishingSpec}
            >
              {isPublishingSpec
                ? 'Публікація...'
                : isPublishedAsSpec
                ? 'Оновити мою анкету в каталозі спеціалістів'
                : 'Зареєструватися як спеціаліст'}
            </button>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={isLoading}>
            {isLoading ? 'Збереження...' : 'Зберегти профіль'}
          </button>
        </form>
      </div>

      <div className={styles.teamsCard}>
        <span className={styles.badge}>КОМАНДИ ТА ЗАПРОШЕННЯ</span>
        <h2 className={styles.title}>Мої проєкти та команди</h2>
        <p className={styles.subtitle}>Команди, які ви створили або куди вас запросили до розробки.</p>

        {loadingTeams ? (
          <p className={styles.noTeamsNote}>Завантаження ваших команд...</p>
        ) : userTeams.length === 0 ? (
          <p className={styles.noTeamsNote}>
            Вас ще не запросили до інших команд і ви ще не створили власну.
            <br />
            Створіть свій проєкт або зареєструйтесь як спеціаліст, щоб отримати запрошення!
          </p>
        ) : (
          <div className={styles.teamsList}>
            {userTeams.map((team) => {
              const myMember = (team.members || []).find(
                (m) => (m.username && m.username.toLowerCase() === user.username.toLowerCase()) ||
                       (m.name && m.name.toLowerCase() === user.username.toLowerCase())
              );
              const isOwner = team.ownerId === user.id || team.authorName === user.username;

              return (
                <div key={team.id} className={styles.teamItem}>
                  <div className={styles.teamInfo}>
                    <div className={styles.teamItemTitle}>{team.title}</div>
                    <div className={styles.teamItemRole}>
                      {isOwner ? '👑 Власник (Тімлід)' : `💼 Роль: ${myMember?.role || 'Учасник'}`}
                    </div>
                  </div>
                  <Link to={`/teams/${team.id}`} className={styles.teamLinkBtn}>
                    Переглянути ➔
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
