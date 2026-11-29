import { Router } from 'express';
import storage from '../storage.js';

const router = Router();

router.get('/', (req, res) => {
  try {
    let developers = storage.getDevelopers();
    const { role, skill, q } = req.query;

    if (q) {
      const query = q.toLowerCase();
      developers = developers.filter(
        (dev) =>
          dev.name.toLowerCase().includes(query) ||
          dev.username.toLowerCase().includes(query)
      );
    }

    if (role) {
      developers = developers.filter(
        (dev) =>
          dev.role === role ||
          (Array.isArray(dev.roles) && dev.roles.includes(role))
      );
    }

    if (skill) {
      developers = developers.filter(
        (dev) => Array.isArray(dev.skills) && dev.skills.includes(skill)
      );
    }

    return res.json(developers);
  } catch {
    return res.status(500).json({ error: 'Помилка сервера при отриманні списку розробників' });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, username, role, roles, skills, availability, bio, userId, projects, rating } = req.body;

    if (!name && !username) {
      return res.status(400).json({ error: 'Вкажіть імʼя або нікнейм' });
    }

    const cleanUsername = username
      ? (username.startsWith('@') ? username : `@${username}`)
      : `@${name.toLowerCase().replace(/\s+/g, '_')}`;

    const initials = (name || cleanUsername).replace('@', '').slice(0, 2).toUpperCase();

    const dev = {
      id: req.body.id || 'dev-' + Date.now(),
      initials,
      username: cleanUsername,
      name: name || cleanUsername.replace('@', ''),
      role: role || 'Програміст',
      roles: Array.isArray(roles) && roles.length ? roles : [role || 'Програміст'],
      skills: Array.isArray(skills) && skills.length ? skills : ['Unity', 'C#'],
      rating: rating || 90,
      projects: projects || 1,
      availability: availability || 'Вільний',
      bio: bio || '',
      userId: userId || null
    };

    const saved = storage.createDeveloper(dev);
    return res.status(201).json(saved);
  } catch {
    return res.status(500).json({ error: 'Помилка сервера при реєстрації спеціаліста' });
  }
});

export default router;
