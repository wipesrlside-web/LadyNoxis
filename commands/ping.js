'use strict';

module.exports = {
    name: 'ping',
    description: 'Verbindungstest',
    usage: '.ping',
    async execute(sock, msg, args, { from, sender }) {
        const start = Date.now();
        await sock.sendMessage(from, { text: '💫 *Pong!* Ich bin da, Schatz~ 🌸' }, { quoted: msg });
        const ms = Date.now() - start;
        await sock.sendMessage(from, { text: `✨ Latenz: *${ms}ms* 💕` });
    }
};
