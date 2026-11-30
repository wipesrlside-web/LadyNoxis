'use strict';
const fs = require('fs');
const path = require('path');

const SETTINGS_FILE = path.join(__dirname, '..', 'data', 'antilink.json');
const WARNS_FILE    = path.join(__dirname, '..', 'data', 'antilink_warns.json');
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

const LINK_REGEX = /(https?:\/\/[^\s]+|www\.[^\s]+|chat\.whatsapp\.com\/[^\s]+)/i;

function containsLink(text) {
    return LINK_REGEX.test(text);
}

// Returns warn count after adding. Resets after kick threshold (3).
function addWarn(groupId, userId) {
    const warns = loadWarns();
    const key = groupId + ':' + userId;
    warns[key] = (warns[key] || 0) + 1;
    saveWarns(warns);
    return warns[key];
}

function resetWarn(groupId, userId) {
    const warns = loadWarns();
    const key = groupId + ':' + userId;
    delete warns[key];
    saveWarns(warns);
}

function getWarn(groupId, userId) {
    return loadWarns()[groupId + ':' + userId] || 0;
}

const KICK_THRESHOLD = 3;

module.exports = { isEnabled, setEnabled, containsLink, addWarn, resetWarn, getWarn, KICK_THRESHOLD };
