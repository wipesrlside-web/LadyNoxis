'use strict';
const { getRole } = require('../modules/roles');

module.exports = {
    name: 'mute',
    description: 'Gruppe muten/unmuten (Admin only)',
    usage: '.mute | .unmute',
    async execute(sock, msg, args, { from, sender, isGroup }) {
        if (!isGroup) return sock.sendMessage(from, { text: '❌ Nur in Gruppen nutzbar.' }, { quoted: msg });
        const role = getRole(sender);
        if (!['owner', 'admin', 'moderator'].includes(role)) {
            return sock.sendMessage(from, { text: '❌ Nur Admins können Gruppen muten.' }, { quoted: msg });
        }
        try {
            await sock.groupSettingUpdate(from, 'announcement');
            await sock.sendMessage(from, { text: '🔇 Gruppe wurde *gemutet*. Nur Admins können schreiben.' }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: `❌ Fehler: ${e.message}` }, { quoted: msg });
        }
    }
};
