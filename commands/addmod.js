'use strict';
const { addRole, hasPermission, getRole, cleanNumber } = require('../modules/roles');

module.exports = {
    name: 'addmod',
    description: 'Fügt einen Moderator hinzu (Admin+)',
    usage: '.addmod @user',
    async execute(sock, msg, args, { from, sender, senderNum }) {
        if (!hasPermission(sender, 'admin')) {
            return sock.sendMessage(from, {
                text: `💖 Nur Admins und Owner können Moderatoren hinzufügen~ 🌸`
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
                text: `🌸 Kein User angegeben!\n\n📌 Nutzung:\n└ .addmod @user`
            }, { quoted: msg });
        }

        const currentRole = getRole(targetId);
        if (currentRole === 'owner' || currentRole === 'admin') {
            return sock.sendMessage(from, {
                text: `💫 @${targetNum} ist bereits *${currentRole}*~ ✨`,
                mentions: [targetId]
            }, { quoted: msg });
        }

        addRole(targetId, 'moderator');

        await sock.sendMessage(from, {
            text: [
                `✨ *Rolle vergeben* 🎀`,
                ``,
                `👤 User › @${targetNum}`,
                `⚔️ Rolle › *Moderator*`,
                `💖 Von › @${senderNum}`
            ].join('\n'),
            mentions: [targetId, sender]
        }, { quoted: msg });
    }
};
