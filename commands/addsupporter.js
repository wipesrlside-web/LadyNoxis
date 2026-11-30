'use strict';
const { addRole, hasPermission, getRole, cleanNumber } = require('../modules/roles');

module.exports = {
    name: 'addsupporter',
    description: 'Fügt einen Supporter hinzu (Mod+)',
    usage: '.addsupporter @user',
    async execute(sock, msg, args, { from, sender, senderNum }) {
        if (!hasPermission(sender, 'moderator')) {
            return sock.sendMessage(from, {
                text: `💖 Nur Moderatoren, Admins und Owner können Supporter hinzufügen~ 🌸`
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
                text: `🌸 Kein User angegeben!\n\n📌 Nutzung:\n└ .addsupporter @user`
            }, { quoted: msg });
        }

        const currentRole = getRole(targetId);
        if (['owner', 'admin', 'moderator'].includes(currentRole)) {
            return sock.sendMessage(from, {
                text: `💫 @${targetNum} hat bereits eine höhere Rolle: *${currentRole}* ✨`,
                mentions: [targetId]
            }, { quoted: msg });
        }

        addRole(targetId, 'supporter');

        await sock.sendMessage(from, {
            text: [
                `✨ *Rolle vergeben* 🎀`,
                ``,
                `👤 User › @${targetNum}`,
                `🔧 Rolle › *Supporter*`,
                `💖 Von › @${senderNum}`
            ].join('\n'),
            mentions: [targetId, sender]
        }, { quoted: msg });
    }
};
