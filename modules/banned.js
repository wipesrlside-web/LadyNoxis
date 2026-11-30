'use strict';

const fs   = require('fs');
const path = require('path');

const BANNED_PATH = path.join(__dirname, '..', 'data', 'banned.json');

function load() {
    const dir = path.dirname(BANNED_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(BANNED_PATH)) fs.writeFileSync(BANNED_PATH, JSON.stringify([], null, 2));
    return JSON.parse(fs.readFileSync(BANNED_PATH, 'utf-8'));
}

function save(data) {
    fs.writeFileSync(BANNED_PATH, JSON.stringify(data, null, 2));
}

function cleanNum(jid) {
    if (!jid) return '';
    const str = typeof jid === 'object' ? (jid.id || jid.jid || String(jid)) : String(jid);
    return str.replace('@s.whatsapp.net', '').replace('@lid', '').replace(/[^0-9]/g, '');
}

// Ban hinzufügen
function addBan(jid, bannedBy, reason = 'Kein Grund angegeben') {
    const list = load();
    const num  = cleanNum(jid);
    if (list.find(b => b.num === num)) return false; // bereits gebannt
    list.push({
        jid,
        num,
        bannedBy: cleanNum(bannedBy),
        reason,
        bannedAt: new Date().toISOString()
    });
    save(list);
    return true;
}

// Ban entfernen
function removeBan(jid) {
    const list    = load();
    const num     = cleanNum(jid);
    const newList = list.filter(b => b.num !== num);
    if (newList.length === list.length) return false; // nicht gefunden
    save(newList);
    return true;
}

// Ist gebannt?
function isBanned(jid) {
    const num = cleanNum(jid);
    return load().find(b => b.num === num) || null;
}

// Alle Gebannten
function getBanList() {
    return load();
}

module.exports = { addBan, removeBan, isBanned, getBanList, cleanNum };
