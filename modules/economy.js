'use strict';
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'economy.json');

function loadAll() {
    if (!fs.existsSync(path.dirname(DATA_FILE))) fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '{}');
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function saveAll(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function getUser(userId) {
    const all = loadAll();
    if (!all[userId]) all[userId] = { balance: 0, bank: 0 };
    return all[userId];
}

function saveUser(userId, userData) {
    const all = loadAll();
    all[userId] = userData;
    saveAll(all);
}

function addBalance(userId, amount) {
    const all = loadAll();
    if (!all[userId]) all[userId] = { balance: 0, bank: 0 };
    all[userId].balance += amount;
    saveAll(all);
    return all[userId];
}

function removeBalance(userId, amount) {
    const all = loadAll();
    if (!all[userId]) all[userId] = { balance: 0, bank: 0 };
    if (all[userId].balance < amount) return { success: false, newBalance: all[userId].balance };
    all[userId].balance -= amount;
    saveAll(all);
    return { success: true, newBalance: all[userId].balance };
}

function getAllUserIds() {
    return Object.keys(loadAll());
}

module.exports = { getUser, saveUser, addBalance, removeBalance, getAllUserIds };
