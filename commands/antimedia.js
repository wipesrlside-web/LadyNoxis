'use strict';
const { getRole } = require('../modules/roles');
const antimedia = require('../modules/antimedia');

module.exports = {
    name: 'antimedia',
    description: 'Antimedia pro Gruppe aktivieren/deaktivieren',
    usage: '.antimedia on | .antimedia off | .antimedia status',
    async execute(sock, msg, args, { from, sender, isGroup }) {
        if (!isGroup) return sock.sendMessage(from, { text: '❌ Nur in Gruppen nutzbar.' }, { quoted: msg });
        const role = getRole(sender);
        if (!['owner', 'admin', 'moderator'].includes(role)) {
            return sock.sendMessage(from, { text: '❌ Nur Admins können Antimedia einstellen.' }, { quoted: msg });
        }
        const sub = (args[0] || '').toLowerCase();
        if (sub === 'on') {
            antimedia.setEnabled(from, true);
            return sock.sendMessage(from, { text: '🖼️ *Antimedia aktiviert.* Bilder/Videos werden gelöscht.' }, { quoted: msg });
        } else if (sub === 'off') {
            antimedia.setEnabled(from, false);
            return sock.sendMessage(from, { text: '✅ *Antimedia deaktiviert.*' }, { quoted: msg });
        } else {
            const status = antimedia.isEnabled(from) ? '✅ AN' : '❌ AUS';
            return sock.sendMessage(from, { text: `🖼️ Antimedia Status: *${status}*` }, { quoted: msg });
        }
    }
};
