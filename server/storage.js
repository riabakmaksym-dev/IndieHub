import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initialTeams, initialDevelopers, initialUsers } from './data/initialData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'data', 'db.json');

class Storage {
  constructor() {
    this.data = {
      teams: [],
      developers: [],
      users: []
    };
    this.init();
  }

  init() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        if (!this.data.teams) this.data.teams = [...initialTeams];
        if (!this.data.developers) this.data.developers = [...initialDevelopers];
        if (!this.data.users) this.data.users = [...initialUsers];
      } else {
        this.data = {
          teams: [...initialTeams],
          developers: [...initialDevelopers],
          users: [...initialUsers]
        };
        this.save();
      }
    } catch {
      this.data = {
        teams: [...initialTeams],
        developers: [...initialDevelopers],
        users: [...initialUsers]
      };
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error(err);
    }
  }

  getUsers() {
    return this.data.users;
  }

  findUserById(id) {
    return this.data.users.find((u) => u.id === id);
  }

  findUserByEmail(email) {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserByUsername(username) {
    return this.data.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  }

  createUser(user) {
    this.data.users.push(user);
    this.save();
    return user;
  }

  updateUser(id, updateData) {
    const index = this.data.users.findIndex((u) => u.id === id);
    if (index === -1) return null;
    this.data.users[index] = { ...this.data.users[index], ...updateData };
    this.save();
    return this.data.users[index];
  }

  getTeams() {
    return this.data.teams;
  }

  findTeamById(id) {
    return this.data.teams.find((t) => String(t.id) === String(id));
  }

  createTeam(team) {
    this.data.teams.unshift(team);
    this.save();
    return team;
  }

  addTeamMember(teamId, member) {
    const team = this.findTeamById(teamId);
    if (!team) return null;

    if (!Array.isArray(team.members)) {
      team.members = [];
    }

    const alreadyIn = team.members.some(
      (m) =>
        (m.username && member.username && m.username.toLowerCase() === member.username.toLowerCase()) ||
        (m.name && member.name && m.name.toLowerCase() === member.name.toLowerCase())
    );

    if (!alreadyIn) {
      team.members.push({
        id: member.id || 'm-' + Date.now(),
        name: member.name || member.username,
        username: member.username || '',
        role: member.role || 'Учасник команди',
        initials: (member.initials || (member.name || member.username || 'УК')).replace('@', '').slice(0, 2).toUpperCase(),
        isOwner: false
      });
      team.membersCount = team.members.length;
      this.save();
    }

    return team;
  }

  getDevelopers() {
    return this.data.developers;
  }

  createDeveloper(dev) {
    const index = this.data.developers.findIndex(
      (d) =>
        (dev.userId && d.userId === dev.userId) ||
        (dev.username && d.username.toLowerCase() === dev.username.toLowerCase()) ||
        (dev.id && d.id === dev.id)
    );

    if (index !== -1) {
      this.data.developers[index] = { ...this.data.developers[index], ...dev };
      this.save();
      return this.data.developers[index];
    } else {
      this.data.developers.unshift(dev);
      this.save();
      return dev;
    }
  }
}

export const storage = new Storage();
export default storage;
