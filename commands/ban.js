'use strict';
const { getRole } = require('../modules/roles');
const { banUser, unbanUser, getBannedList, cleanNumber } = require('../modules/banned');

module.exports = {
    name: 'ban',
    description: 'Bannt/entbannt einen User vom Bot (Owner only)',
    usage: '.ban @user | .ban list | .unban @user',
    async execute(sock, msg, args, { from, sender }) {
        const role = getRole(sender);
        if (role !== 'owner') {
            return sock.sendMessage(from, { text: '❌ Nur Owner können diesen Befehl nutzen.' }, { quoted: msg });
        }

        const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        const cmd = args[0];

        if (cmd === 'list') {
            const list = getBannedList();
            if (list.length === 0) return sock.sendMessage(from, { text: '📋 Keine gebannten User.' }, { quoted: msg });
            const text = '🚫 *Gebannte User:*\n\n' + list.map(e => `• +${e.num} — ${e.reason}`).join('\n');
            return sock.sendMessage(from, { text }, { quoted: msg });
        }

        if (!mentioned.length) {
            return sock.sendMessage(from, { text: '⚠️ Bitte einen User markieren.' }, { quoted: msg });
        }

        const target = mentioned[0];
        const reason = args.slice(1).join(' ') || 'Kein Grund angegeben';
        banUser(target, reason);
        await sock.sendMessage(from, {
            text: `🚫 @${cleanNumber(target)} wurde gebannt.\n📝 Grund: ${reason}`,
            mentions: [target]
        }, { quoted: msg });
    }
};
