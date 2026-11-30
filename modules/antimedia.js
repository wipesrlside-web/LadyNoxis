'use strict';
const fs = require('fs');
const path = require('path');

const SETTINGS_FILE = path.join(__dirname, '..', 'data', 'antimedia.json');
const WARNS_FILE    = path.join(__dirname, '..', 'data', 'antimedia_warns.json');
const DATA_DIR      = path.join(__dirname, '..', 'data');

function ensureDir() {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadSettings() {
    ensureDir();
    if (!fs.existsSync(SETTINGS_FILE)) fs.writeFileSync(SETTINGS_FILE, '{}');
    return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf-8'));
}

function saveSettings(data) {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(data, null, 2));
}

function loadWarns() {
    ensureDir();
    if (!fs.existsSync(WARNS_FILE)) fs.writeFileSync(WARNS_FILE, '{}');
    return JSON.parse(fs.readFileSync(WARNS_FILE, 'utf-8'));
}

function saveWarns(data) {
    fs.writeFileSync(WARNS_FILE, JSON.stringify(data, null, 2));
}

function isEnabled(groupId) {
    return !!loadSettings()[groupId];
}

function setEnabled(groupId, value) {
    const s = loadSettings();
    s[groupId] = !!value;
    saveSettings(s);
}

function isMediaMessage(msg) {
    if (!msg || !msg.message) return false;
    const m = msg.message;
    // Not a viewOnce message, and is image or video
    const isViewOnce = !!(m.viewOnceMessage || m.viewOnceMessageV2 || m.viewOnceMessageV2Extension
        || m.imageMessage?.viewOnce || m.videoMessage?.viewOnce);
    if (isViewOnce) return false;
    return !!(m.imageMessage || m.videoMessage);
}

function addWarn(groupId, userId) {
    const warns = loadWarns();
    const key = groupId + ':' + userId;
    warns[key] = (warns[key] || 0) + 1;
    saveWarns(warns);
    return warns[key];
}

function resetWarn(groupId, userId) {
    const warns = loadWarns();
    delete warns[groupId + ':' + userId];
    saveWarns(warns);
}

const KICK_THRESHOLD = 3;

module.exports = { isEnabled, setEnabled, isMediaMessage, addWarn, resetWarn, KICK_THRESHOLD };
