import styles from './UserCard.module.css';

export const UserCard = ({
  id,
  initials = 'PD',
  username = '@pixel_dev',
  name,
  role = 'Учасник спільноти',
  projects = 4,
  roles = ['Програміст', 'Геймдизайнер'],
  skills = ['Unity', 'C#', 'Godot'],
  rating = 87,
  availability = 'Вільний',
  onInvite,
  isInvited = false
}) => {
  const displayName = name || username;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.avatar}>{initials}</div>
        <div className={styles.userInfo}>
          <h4 className={styles.username}>{displayName}</h4>
          <div className={styles.roleSub}>{role} • <span className={styles.availText}>{availability}</span></div>
        </div>
        <div className={styles.projectsCount}>
          <div>{projects}</div>
          <small>проєктів</small>
        </div>
      </div>

      <div className={styles.tags}>
        {roles.map((r, i) => (
          <span key={i} className={styles.tag}>{r}</span>
        ))}
      </div>

      <div className={styles.tags}>
        {skills.map((s, i) => (
          <span key={i} className={styles.skillTag}>{s}</span>
        ))}
      </div>

      <div className={styles.footer}>
        <div className={styles.rating}>Репутація: <span className={styles.ratingVal}>{rating}</span></div>
        <button
          className={isInvited ? styles.invitedBtn : styles.inviteBtn}
          onClick={() => onInvite && onInvite({ id, username, name: displayName, role, initials })}
          disabled={isInvited}
        >
          {isInvited ? '✓ Запрошено' : 'Запросити'}
        </button>
      </div>
    </div>
  );
};

export default UserCard;
