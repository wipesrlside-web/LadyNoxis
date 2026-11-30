'use strict';
const fs = require('fs');
const path = require('path');

const BANNED_FILE = path.join(__dirname, '..', 'data', 'banned.json');

function loadBanned() {
    if (!fs.existsSync(path.dirname(BANNED_FILE))) fs.mkdirSync(path.dirname(BANNED_FILE), { recursive: true });
    if (!fs.existsSync(BANNED_FILE)) fs.writeFileSync(BANNED_FILE, JSON.stringify({ banned: [] }, null, 2));
    return JSON.parse(fs.readFileSync(BANNED_FILE, 'utf-8'));
}

function saveBanned(data) {
    fs.writeFileSync(BANNED_FILE, JSON.stringify(data, null, 2));
}

function cleanNumber(userId) {
    return userId.replace('@s.whatsapp.net', '').replace('@lid', '').replace(/[^0-9]/g, '');
}

function isBanned(userId) {
    const num = cleanNumber(userId);
    const db = loadBanned();
    return db.banned.some(e => (typeof e === 'object' ? e.num : e) === num);
}

function banUser(userId, reason = 'No reason given') {
    const num = cleanNumber(userId);
    const db = loadBanned();
    if (!db.banned.some(e => (typeof e === 'object' ? e.num : e) === num)) {
        db.banned.push({ num, jid: userId, reason, bannedAt: new Date().toISOString() });
        saveBanned(db);
    }
}

function unbanUser(userId) {
    const num = cleanNumber(userId);
    const db = loadBanned();
    db.banned = db.banned.filter(e => (typeof e === 'object' ? e.num : e) !== num);
    saveBanned(db);
}

function getBannedList() {
    return loadBanned().banned;
}

module.exports = { isBanned, banUser, unbanUser, getBannedList, cleanNumber };
