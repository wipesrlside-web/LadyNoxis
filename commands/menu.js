'use strict';

module.exports = {
    name: 'menu',
    description: 'Zeigt alle Befehle an',
    usage: '.menu',
    async execute(sock, msg, args, { from, commands }) {
        const lines = [
            '╔══════════════════════╗',
            '║   💜 *LADY NOXIS*   ║',
            '║     Command Menu     ║',
            '╚══════════════════════╝',
            '',
            '📌 *Prefix:* `.`',
            '',
            '🔧 *Allgemein*',
            '  `.ping` — Verbindungstest',
            '  `.info` — Bot-Info',
            '  `.menu` — Dieses Menü',
            '',
            '🛡️ *Moderation* (Admin)',
            '  `.antilink on/off` — Antilink einstellen',
            '  `.antimedia on/off` — Antimedia einstellen',
            '  `.mute` — Gruppe muten',
            '  `.unmute` — Gruppe unmuten',
            '',
            '👑 *Owner*',
            '  `.ban @user [grund]` — User bannen',
            '  `.ban list` — Banliste anzeigen',
            '',
            '_💜 LADY NOXIS — Community Bot_',
        ];
        await sock.sendMessage(from, { text: lines.join('\n') }, { quoted: msg });
    }
};
