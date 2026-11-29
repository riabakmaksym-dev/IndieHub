import { useState, useMemo, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import UserCard from '../components/UserCard';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import styles from './Developers.module.css';

export const Developers = () => {
  const { data: developers, loading, error, refetch } = useFetch(api.getDevelopers);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [roleFilter, setRoleFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');

  const [showSpecModal, setShowSpecModal] = useState(false);
  const [specRole, setSpecRole] = useState(user?.role || 'Програміст');
  const [specSkills, setSpecSkills] = useState(user?.skills ? user.skills.join(', ') : 'Unity, C#');
  const [specAvailability, setSpecAvailability] = useState('Вільний');
  const [specBio, setSpecBio] = useState(user?.bio || '');
  const [isSubmittingSpec, setIsSubmittingSpec] = useState(false);

  const [inviteDev, setInviteDev] = useState(null);
  const [userTeams, setUserTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [inviteRole, setInviteRole] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [invitedDevIds, setInvitedDevIds] = useState(new Set());

  const [alertMessage, setAlertMessage] = useState('');

  useEffect(() => {
    if (isAuthenticated && user) {
      api.getTeams().then((teams) => {
        const owned = (teams || []).filter(
          (t) => t.ownerId === user.id || t.authorName === user.username
        );
        setUserTeams(owned);
        if (owned.length > 0) {
          setSelectedTeamId(owned[0].id);
        }
      });
    }
  }, [isAuthenticated, user]);

  const handleOpenInvite = (dev) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setInviteDev(dev);
    setInviteRole(dev.role || 'Учасник команди');
  };

  const handleConfirmInvite = async (e) => {
    e.preventDefault();
    if (!selectedTeamId || !inviteDev) return;

    setIsInviting(true);
    try {
      const selectedTeam = userTeams.find((t) => String(t.id) === String(selectedTeamId));
      await api.addTeamMember(selectedTeamId, {
        name: inviteDev.name || inviteDev.username,
        username: inviteDev.username,
        role: inviteRole || inviteDev.role || 'Учасник команди',
        initials: inviteDev.initials
      });

      setInvitedDevIds((prev) => new Set(prev).add(inviteDev.id));
      setAlertMessage(`✓ Спеціаліста ${inviteDev.name || inviteDev.username} успішно запрошено до команди "${selectedTeam?.title || ''}"!`);
      setInviteDev(null);
      setTimeout(() => setAlertMessage(''), 5000);
    } catch {
      alert('Помилка при надсиланні запрошення');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRegisterSpecialist = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setIsSubmittingSpec(true);
    try {
      const parsedSkills = specSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await api.registerDeveloper({
        name: user.username,
        username: user.username,
        role: specRole,
        roles: [specRole],
        skills: parsedSkills.length ? parsedSkills : ['Unity', 'C#'],
        availability: specAvailability,
        bio: specBio,
        userId: user.id
      });

      await refetch();
      setShowSpecModal(false);
      setAlertMessage('✓ Вас успішно зареєстровано як спеціаліста! Тепер інші розробники можуть знайти вас і запросити до команди.');
      setTimeout(() => setAlertMessage(''), 6000);
    } catch {
      alert('Помилка при реєстрації спеціаліста');
    } finally {
      setIsSubmittingSpec(false);
    }
  };

  const filteredDevelopers = useMemo(() => {
    if (!developers) return [];
    return developers.filter((dev) => {
      const matchRole = !roleFilter || dev.roles?.includes(roleFilter) || dev.role === roleFilter;
      const matchSkill = !skillFilter || dev.skills?.includes(skillFilter);
      return matchRole && matchSkill;
    });
  }, [developers, roleFilter, skillFilter]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.badge}>ПОШУК КОМАНДИ ТА СПЕЦІАЛІСТІВ</span>
          <h1 className={styles.title}>Знайти учасників</h1>
          <p className={styles.subtitle}>
            Знайдіть фахівців для своєї гри або зареєструйтесь самі, щоб інші команди могли покликати вас у свій проєкт.
          </p>
        </div>

        <button
          className={styles.regSpecBtn}
          onClick={() => {
            if (!isAuthenticated) {
              navigate('/login');
            } else {
              setShowSpecModal(true);
            }
          }}
        >
          <span>+</span> Зареєструватися як спеціаліст
        </button>
      </div>

      {alertMessage && (
        <div className={styles.alertSuccess}>
          <span>{alertMessage}</span>
          <button
            onClick={() => setAlertMessage('')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
          >
            ✕
          </button>
        </div>
      )}

      <div className={styles.filtersBar}>
        <select
          className={styles.select}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">Усі ролі</option>
          <option value="Програміст">Програміст</option>
          <option value="2D-художник">2D-художник</option>
          <option value="3D-художник">3D-художник</option>
          <option value="Геймдизайнер">Геймдизайнер</option>
          <option value="Саунд-дизайнер">Саунд-дизайнер</option>
          <option value="Тестувальник">Тестувальник</option>
        </select>

        <select
          className={styles.select}
          value={skillFilter}
          onChange={(e) => setSkillFilter(e.target.value)}
        >
          <option value="">Усі навички</option>
          <option value="Unity">Unity</option>
          <option value="C#">C#</option>
          <option value="Godot">Godot</option>
          <option value="Unreal">Unreal</option>
          <option value="C++">C++</option>
          <option value="Photoshop">Photoshop</option>
          <option value="Figma">Figma</option>
          <option value="Blender">Blender</option>
        </select>
      </div>

      {loading && <div className={styles.statusMessage}>Завантаження розробників...</div>}
      {error && <div className={styles.errorMessage}>Помилка: {error}</div>}

      <div className={styles.grid}>
        {filteredDevelopers.map((dev) => (
          <UserCard
            key={dev.id}
            id={dev.id}
            initials={dev.initials}
            username={dev.username}
            name={dev.name}
            role={dev.role}
            roles={dev.roles}
            skills={dev.skills}
            rating={dev.rating}
            projects={dev.projects}
            availability={dev.availability}
            onInvite={handleOpenInvite}
            isInvited={invitedDevIds.has(dev.id)}
          />
        ))}
      </div>

      {showSpecModal && (
        <div className={styles.modalOverlay} onClick={() => setShowSpecModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>Анкета спеціаліста</h2>
            <p className={styles.modalDesc}>
              Опублікуйте свій профіль, щоб творці ігор бачили ваші навички та надсилали запрошення до команд.
            </p>

            <form onSubmit={handleRegisterSpecialist} className={styles.modalForm}>
              <div className={styles.modalField}>
                <label className={styles.modalLabel}>Нікнейм / Імʼя</label>
                <input
                  type="text"
                  className={styles.modalInput}
                  value={user?.username || ''}
                  disabled
                />
              </div>

              <div className={styles.modalField}>
                <label className={styles.modalLabel}>Основна роль</label>
                <select
                  className={styles.modalInput}
                  value={specRole}
                  onChange={(e) => setSpecRole(e.target.value)}
                >
                  <option value="Програміст">Програміст</option>
                  <option value="2D-художник">2D-художник</option>
                  <option value="3D-художник">3D-художник</option>
                  <option value="Геймдизайнер">Геймдизайнер</option>
                  <option value="Саунд-дизайнер">Саунд-дизайнер</option>
                  <option value="Тестувальник">Тестувальник</option>
                </select>
              </div>

              <div className={styles.modalField}>
                <label className={styles.modalLabel}>Навички (через кому)</label>
                <input
                  type="text"
                  className={styles.modalInput}
                  placeholder="Unity, C#, Blender, Photoshop..."
                  value={specSkills}
                  onChange={(e) => setSpecSkills(e.target.value)}
                  required
                />
              </div>

              <div className={styles.modalField}>
                <label className={styles.modalLabel}>Статус пошуку</label>
                <select
                  className={styles.modalInput}
                  value={specAvailability}
                  onChange={(e) => setSpecAvailability(e.target.value)}
                >
                  <option value="Вільний">Вільний для проєктів</option>
                  <option value="Шукає проєкт">Активно шукає проєкт</option>
                  <option value="Частково зайнятий">Частково зайнятий</option>
                </select>
              </div>

              <div className={styles.modalField}>
                <label className={styles.modalLabel}>Про себе / Досвід</label>
                <textarea
                  className={styles.modalSelectTextarea}
                  rows={3}
                  placeholder="Коротко розкажіть про свій досвід та ігри, які вас цікавлять..."
                  value={specBio}
                  onChange={(e) => setSpecBio(e.target.value)}
                />
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.modalCancelBtn}
                  onClick={() => setShowSpecModal(false)}
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  className={styles.modalSubmitBtn}
                  disabled={isSubmittingSpec}
                >
                  {isSubmittingSpec ? 'Публікація...' : 'Опублікувати анкету'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {inviteDev && (
        <div className={styles.modalOverlay} onClick={() => setInviteDev(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>Запросити до команди</h2>
            <p className={styles.modalDesc}>
              Ви запрошуєте спеціаліста <strong>{inviteDev.name || inviteDev.username}</strong> ({inviteDev.role}) до своєї гри.
            </p>

            {userTeams.length === 0 ? (
              <div className={styles.noTeamsBox}>
                <p>У вас ще немає створеної команди, куди можна запросити людей.</p>
                <Link to="/create-team" className={styles.createTeamLink}>
                  + Створити команду зараз
                </Link>
              </div>
            ) : (
              <form onSubmit={handleConfirmInvite} className={styles.modalForm}>
                <div className={styles.modalField}>
                  <label className={styles.modalLabel}>Оберіть команду</label>
                  <select
                    className={styles.modalInput}
                    value={selectedTeamId}
                    onChange={(e) => setSelectedTeamId(e.target.value)}
                    required
                  >
                    {userTeams.map((team) => (
                      <option key={team.id} value={team.id}>
                        {team.title} ({team.category || team.genre})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.modalField}>
                  <label className={styles.modalLabel}>Призначити роль у команді</label>
                  <input
                    type="text"
                    className={styles.modalInput}
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    placeholder="Наприклад: Lead Developer, 2D-Artist..."
                    required
                  />
                </div>

                <div className={styles.modalActions}>
                  <button
                    type="button"
                    className={styles.modalCancelBtn}
                    onClick={() => setInviteDev(null)}
                  >
                    Скасувати
                  </button>
                  <button
                    type="submit"
                    className={styles.modalSubmitBtn}
                    disabled={isInviting}
                  >
                    {isInviting ? 'Додавання...' : 'Додати до команди'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Developers;
