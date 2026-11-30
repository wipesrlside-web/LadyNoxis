'use strict';
const { getRole } = require('../modules/roles');

module.exports = {
    name: 'unmute',
    description: 'Gruppe unmuten (Admin only)',
    usage: '.unmute',
    async execute(sock, msg, args, { from, sender, isGroup }) {
        if (!isGroup) return sock.sendMessage(from, { text: '❌ Nur in Gruppen nutzbar.' }, { quoted: msg });
        const role = getRole(sender);
        if (!['owner', 'admin', 'moderator'].includes(role)) {
            return sock.sendMessage(from, { text: '❌ Nur Admins können Gruppen unmuten.' }, { quoted: msg });
        }
        try {
            await sock.groupSettingUpdate(from, 'not_announcement');
            await sock.sendMessage(from, { text: '🔊 Gruppe wurde *entmutet*. Alle können wieder schreiben.' }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: `❌ Fehler: ${e.message}` }, { quoted: msg });
        }
    }
};
