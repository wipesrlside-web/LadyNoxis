'use strict';
const { getRole } = require('../modules/roles');
const antilink = require('../modules/antilink');

module.exports = {
    name: 'antilink',
    description: 'Antilink pro Gruppe aktivieren/deaktivieren',
    usage: '.antilink on | .antilink off | .antilink status',
    async execute(sock, msg, args, { from, sender, isGroup }) {
        if (!isGroup) return sock.sendMessage(from, { text: '❌ Nur in Gruppen nutzbar.' }, { quoted: msg });
        const role = getRole(sender);
        if (!['owner', 'admin', 'moderator'].includes(role)) {
            return sock.sendMessage(from, { text: '❌ Nur Admins können Antilink einstellen.' }, { quoted: msg });
        }
        const sub = (args[0] || '').toLowerCase();
        if (sub === 'on') {
            antilink.setEnabled(from, true);
            return sock.sendMessage(from, { text: '🔗 *Antilink aktiviert.* Links werden gelöscht und User verwarnt.' }, { quoted: msg });
        } else if (sub === 'off') {
            antilink.setEnabled(from, false);
            return sock.sendMessage(from, { text: '✅ *Antilink deaktiviert.*' }, { quoted: msg });
        } else {
            const status = antilink.isEnabled(from) ? '✅ AN' : '❌ AUS';
            return sock.sendMessage(from, { text: `🔗 Antilink Status: *${status}*` }, { quoted: msg });
        }
    }
};
