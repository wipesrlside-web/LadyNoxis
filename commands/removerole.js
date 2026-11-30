'use strict';
const { removeRole, hasPermission, getRole, cleanNumber } = require('../modules/roles');

module.exports = {
    name: 'removerole',
    description: 'Entfernt die Rolle eines Users (Admin+)',
    usage: '.removerole @user',
    async execute(sock, msg, args, { from, sender, senderNum }) {
        if (!hasPermission(sender, 'admin')) {
            return sock.sendMessage(from, {
                text: `💖 Nur Admins und Owner können Rollen entfernen~ 🌸`
            }, { quoted: msg });
        }

        let targetId = null;
        let targetNum = null;

        if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
            targetId = msg.message.extendedTextMessage.contextInfo.participant;
            targetNum = cleanNumber(targetId);
        } else if (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
            targetId = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
            targetNum = cleanNumber(targetId);
        }

        if (!targetId) {
            return sock.sendMessage(from, {
                text: `🌸 Kein User angegeben!\n\n📌 Nutzung:\n└ .removerole @user`
            }, { quoted: msg });
        }

        const currentRole = getRole(targetId);

        if (currentRole === 'owner') {
            return sock.sendMessage(from, { text: `💫 Der Owner kann nicht degradiert werden~ 👑` }, { quoted: msg });
        }
        if (currentRole === 'user') {
            return sock.sendMessage(from, {
                text: `🌸 @${targetNum} hat keine Rolle.`,
                mentions: [targetId]
            }, { quoted: msg });
        }
        if (currentRole === 'admin' && !hasPermission(sender, 'owner')) {
            return sock.sendMessage(from, { text: `💖 Nur der Owner kann Admins degradieren~ 🌸` }, { quoted: msg });
        }

        removeRole(targetId, currentRole);

        const roleEmojis = { admin: '🛡️', moderator: '⚔️', supporter: '🔧' };

        await sock.sendMessage(from, {
            text: [
                `🗑️ *Rolle entfernt* 🎀`,
                ``,
                `👤 User › @${targetNum}`,
                `${roleEmojis[currentRole] || '❓'} Rolle › *${currentRole}* entfernt`,
                `💖 Von › @${senderNum}`
            ].join('\n'),
            mentions: [targetId, sender]
        }, { quoted: msg });
    }
};
