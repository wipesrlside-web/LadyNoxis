'use strict';
const { addRole, hasPermission, getRole, cleanNumber } = require('../modules/roles');

module.exports = {
    name: 'addadmin',
    description: 'Fügt einen Admin hinzu (Owner only)',
    usage: '.addadmin @user',
    async execute(sock, msg, args, { from, sender, senderNum }) {
        if (!hasPermission(sender, 'owner')) {
            return sock.sendMessage(from, {
                text: `💖 Nur der Owner kann Admins hinzufügen~ 🌸`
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
                text: `🌸 Kein User angegeben!\n\n📌 Nutzung:\n└ .addadmin @user`
            }, { quoted: msg });
        }

        const currentRole = getRole(targetId);
        if (currentRole === 'owner') {
            return sock.sendMessage(from, {
                text: `💫 @${targetNum} ist bereits *Owner*~ 👑`,
                mentions: [targetId]
            }, { quoted: msg });
        }

        addRole(targetId, 'admin');

        await sock.sendMessage(from, {
            text: [
                `✨ *Rolle vergeben* 🎀`,
                ``,
                `👤 User › @${targetNum}`,
                `🛡️ Rolle › *Admin*`,
                `💖 Von › @${senderNum}`
            ].join('\n'),
            mentions: [targetId, sender]
        }, { quoted: msg });
    }
};
