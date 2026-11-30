const fs = require('fs');
const path = require('path');

const ROLES_PATH = path.join(__dirname, '..', 'data', 'roles.json');

const ROLE_LEVELS = {
    owner:     5,
    admin:     4,
    moderator: 3,
    supporter: 2,
    legacy:    1,  // unter Supporter, über User — keine extra Rechte
    user:      0,
};

function loadRoles() {
    if (!fs.existsSync(path.dirname(ROLES_PATH))) {
        fs.mkdirSync(path.dirname(ROLES_PATH), { recursive: true });
    }
    if (!fs.existsSync(ROLES_PATH)) {
        fs.writeFileSync(ROLES_PATH, JSON.stringify({ admins: [], moderators: [], supporters: [], legacys: [] }, null, 2));
    }
    return JSON.parse(fs.readFileSync(ROLES_PATH, 'utf-8'));
}

function saveRoles(data) {
    fs.writeFileSync(ROLES_PATH, JSON.stringify(data, null, 2));
}

// Nummer ohne @-Suffix extrahieren
function cleanNumber(userId) {
    return userId.replace('@s.whatsapp.net', '').replace('@lid', '').replace(/[^0-9]/g, '');
}

// Eintrag aus DB suchen per Nummer
function findEntry(list, num) {
    if (!list) return null;
    return list.find(e => (typeof e === 'object' ? e.num : e) === num) || null;
}

function getRole(userId) {
    const num = cleanNumber(userId);
    const owners = global.OWNER_NUMBERS?.map(o => o.replace(/[^0-9]/g, '')) || [];
    const ownerLids = global.OWNER_LIDS?.map(o => o.replace(/[^0-9]/g, '')) || [];

    if (owners.includes(num) || ownerLids.includes(num)) return 'owner';

    const db = loadRoles();
    if (findEntry(db.admins, num)) return 'admin';
    if (findEntry(db.moderators, num)) return 'moderator';
    if (findEntry(db.supporters, num)) return 'supporter';
    if (findEntry(db.legacys, num)) return 'legacy';
    return 'user';
}

function getRoleLevel(userId) {
    return ROLE_LEVELS[getRole(userId)] ?? 0;
}

function hasPermission(userId, minRole) {
    return getRoleLevel(userId) >= (ROLE_LEVELS[minRole] ?? 0);
}

// Speichert originale JID für korrekte Mentions
function addRole(userId, role) {
    const num = cleanNumber(userId);
    const db = loadRoles();
    const key = role + 's';
    if (!db[key]) db[key] = [];
    // Alten Eintrag entfernen
    db[key] = db[key].filter(e => (typeof e === 'object' ? e.num : e) !== num);
    // Neuen Eintrag mit originaler JID speichern
    db[key].push({ num, jid: userId });
    saveRoles(db);
}

function removeRole(userId, role) {
    const num = cleanNumber(userId);
    const db = loadRoles();
    const key = role + 's';
    if (!db[key]) return;
    db[key] = db[key].filter(e => (typeof e === 'object' ? e.num : e) !== num);
    saveRoles(db);
}

// Gibt originale JID zurück (für Mentions)
function getJid(userId) {
    const num = cleanNumber(userId);
    const db = loadRoles();
    for (const key of ['admins', 'moderators', 'supporters']) {
        const entry = findEntry(db[key], num);
        if (entry && typeof entry === 'object') return entry.jid;
    }
    return userId;
}

// Gibt alle Einträge einer Rolle zurück
function getRoleList(role) {
    const db = loadRoles();
    const key = role + 's';
    return (db[key] || []).map(e => typeof e === 'object' ? e : { num: e, jid: e + '@s.whatsapp.net' });
}

const ROLE_EMOJI = {
    owner:     '👑',
    admin:     '🛡️',
    moderator: '⚔️',
    supporter: '🔧',
    legacy:    '🌟',
    user:      '👤'
};

module.exports = {
    getRole,
    getRoleLevel,
    hasPermission,
    addRole,
    removeRole,
    cleanNumber,
    getJid,
    getRoleList,
    ROLE_LEVELS,
    ROLE_EMOJI
};
