'use strict';

module.exports = {
    name: 'ping',
    description: 'Pong!',
    usage: '.ping',
    async execute(sock, msg, args, { from, sender }) {
        const start = Date.now();
        await sock.sendMessage(from, { text: '🏓 *Pong!* — LADY NOXIS antwortet.' }, { quoted: msg });
        const ms = Date.now() - start;
        await sock.sendMessage(from, { text: `⚡ Latenz: *${ms}ms*` });
    }
};
