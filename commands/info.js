'use strict';

module.exports = {
    name: 'info',
    description: 'Bot Info',
    usage: '.info',
    async execute(sock, msg, args, { from }) {
        const text = [
            '🎀 *LADY NOXIS* 💖',
            '┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄',
            '',
            '🌸 *Bot:* LADY NOXIS',
            '✨ *Engine:* Baileys v7',
            '💅 *Prefix:* `.`',
            '🦋 *Mode:* Pairing Code',
            '',
            '💖 *Die süße Lady der NOXIS Community* 🌺',
            '',
            '_Made with 💕 for the Community_',
        ].join('\n');
        await sock.sendMessage(from, { text }, { quoted: msg });
    }
};
