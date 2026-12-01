'use strict';

const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore,
    Browsers
} = require('@whiskeysockets/baileys');

const pino = require('pino');
const readline = require('readline');
const chalk = require('chalk');
const boxen = require('boxen');
const ora = require('ora');
const path = require('path');
const fs = require('fs');

// ─────────────────────────────────────────────
//  OWNER KONFIGURATION
// ─────────────────────────────────────────────
global.OWNER_NUMBERS = [
    '4915229548475',
    '4915229550903',
    '4915237853646',
    '4915229236623',
    '4915146743828',
];
global.OWNER_LIDS = [];
global.CO_OWNER_NUMBERS = [];
global.CO_OWNER_LIDS    = [];
global.OWNER_JIDS = [
    ...global.OWNER_NUMBERS.map(n => n + '@s.whatsapp.net'),
    ...global.OWNER_LIDS.map(n => n + '@lid'),
];

// ─────────────────────────────────────────────
//  HELPERS
// ─────────────────────────────────────────────
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function showBanner() {
    console.clear();
    const banner = [
        '',
        chalk.magenta.bold('  ██╗      █████╗ ██████╗ ██╗   ██╗    ███╗   ██╗ ██████╗ ██╗  ██╗██╗███████╗'),
        chalk.magenta.bold('  ██║     ██╔══██╗██╔══██╗╚██╗ ██╔╝    ████╗  ██║██╔═══██╗╚██╗██╔╝██║██╔════╝'),
        chalk.magenta.bold('  ██║     ███████║██║  ██║ ╚████╔╝     ██╔██╗ ██║██║   ██║ ╚███╔╝ ██║███████╗'),
        chalk.magenta.bold('  ██║     ██╔══██║██║  ██║  ╚██╔╝      ██║╚██╗██║██║   ██║ ██╔██╗ ██║╚════██║'),
        chalk.magenta.bold('  ███████╗██║  ██║██████╔╝   ██║       ██║ ╚████║╚██████╔╝██╔╝ ██╗██║███████║'),
        chalk.magenta.bold('  ╚══════╝╚═╝  ╚═╝╚═════╝    ╚═╝       ╚═╝  ╚═══╝ ╚═════╝ ╚═╝  ╚═╝╚═╝╚══════╝'),
        '',
    ].join('\n');
    console.log(banner);

    const info = boxen(
        chalk.magenta.bold('  💖 LADY NOXIS 💖  ') + chalk.gray('v1.0.0') + '\n' +
        chalk.gray('─────────────────────────────') + '\n' +
        chalk.green('  ✓ ') + chalk.white('Status: ') + chalk.greenBright('ONLINE 🌸') + '\n' +
        chalk.yellow('  ✨ ') + chalk.white('Engine: ') + chalk.yellowBright('Baileys v7') + '\n' +
        chalk.magenta('  💅 ') + chalk.white('Prefix: ') + chalk.magentaBright('.') + '\n' +
        chalk.cyan('  🦋 ') + chalk.white('Mode:   ') + chalk.cyanBright('Pairing Code'),
        { padding: 1, margin: 1, borderStyle: 'double', borderColor: 'magenta' }
    );
    console.log(info);
    await sleep(300);
}

async function loadingAnimation(text, duration = 800) {
    const spinner = ora({ text: chalk.magenta(text), spinner: 'dots12', color: 'magenta' }).start();
    await sleep(duration);
    spinner.succeed(chalk.greenBright(text + ' ✓'));
}

async function bootSequence() {
    await showBanner();
    for (const [text, dur] of [
        ['💖 Initialisiere LADY NOXIS...', 600],
        ['🌸 Lade Module...', 800],
        ['✨ Verbinde mit WhatsApp...', 1000],
    ]) {
        await loadingAnimation(text, dur);
    }
    console.log();
}

// ─────────────────────────────────────────────
//  PAIRING SYSTEM
// ─────────────────────────────────────────────
function getPairingNumber() {
    return new Promise((resolve) => {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
        console.log();
        console.log(boxen(
            chalk.magenta.bold('  💖 PAIRING SYSTEM — LADY NOXIS 💖  ') + '\n' +
            chalk.gray('─────────────────────────────────') + '\n' +
            chalk.white('  Gib deine WhatsApp Nummer ein 🌸\n') +
            chalk.gray('  Format: ') + chalk.greenBright('4917612345678') + '\n' +
            chalk.gray('  (mit Ländervorwahl, ohne +)'),
            { padding: 1, margin: { top: 0, bottom: 1, left: 2, right: 2 }, borderStyle: 'round', borderColor: 'magenta' }
        ));
        rl.question(chalk.magenta('  💅 ') + chalk.white('Nummer: '), (answer) => {
            rl.close();
            resolve(answer.replace(/[^0-9]/g, ''));
        });
    });
}

// ─────────────────────────────────────────────
//  COMMANDS LADEN
// ─────────────────────────────────────────────
const commands = new Map();

function loadCommands() {
    const cmdPath = path.join(__dirname, 'commands');
    if (!fs.existsSync(cmdPath)) return;
    const files = fs.readdirSync(cmdPath).filter(f => f.endsWith('.js'));
    for (const file of files) {
        try {
            const cmd = require(path.join(cmdPath, file));
            commands.set(cmd.name, cmd);
            console.log(chalk.gray('  [CMD] ') + chalk.magenta('✓ ') + chalk.white(cmd.name));
        } catch (e) {
            console.log(chalk.red('  [CMD] ✗ ' + file + ' — ' + e.message));
        }
    }
    console.log();
}

// ─────────────────────────────────────────────
//  HAUPTBOT
// ─────────────────────────────────────────────
let savedPhoneNumber = null;
const SESSION_DIR = path.join(__dirname, 'session');
const NUMBER_FILE = path.join(__dirname, 'session', '.number');

async function startBot(isReconnect = false) {
    if (!isReconnect) await bootSequence();

    if (!fs.existsSync(SESSION_DIR)) fs.mkdirSync(SESSION_DIR, { recursive: true });

    const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);
    const { version } = await fetchLatestBaileysVersion();

    if (!savedPhoneNumber) {
        if (fs.existsSync(NUMBER_FILE)) {
            savedPhoneNumber = fs.readFileSync(NUMBER_FILE, 'utf-8').trim();
            console.log(boxen(
                chalk.magenta.bold('  💖 PAIRING SYSTEM — LADY NOXIS 💖  ') + '\n' +
                chalk.gray('─────────────────────────────────') + '\n' +
                chalk.white('  Gespeicherte Nummer: ') + chalk.greenBright('+' + savedPhoneNumber) + ' 🌸\n' +
                chalk.gray('  (session löschen zum Ändern)'),
                { padding: 1, margin: { top: 0, bottom: 1, left: 2, right: 2 }, borderStyle: 'round', borderColor: 'magenta' }
            ));
        } else {
            savedPhoneNumber = await getPairingNumber();
            fs.writeFileSync(NUMBER_FILE, savedPhoneNumber, 'utf-8');
        }
    }

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' }))
        },
        browser: Browsers.ubuntu('Chrome'),
        markOnlineOnConnect: true,
        keepAliveIntervalMs: 30000,
        connectTimeoutMs: 60000,
        defaultQueryTimeoutMs: 60000,
        retryRequestDelayMs: 2000,
    });

    if (!sock.authState.creds.registered) {
        await sleep(1500);
        const spinner = ora({ text: chalk.magenta('💖 Pairing Code wird generiert...'), spinner: 'aesthetic', color: 'magenta' }).start();
        await sleep(2000);
        try {
            const code = await sock.requestPairingCode(savedPhoneNumber);
            spinner.stop();
            console.log();
            console.log(boxen(
                chalk.green.bold('  ✓ PAIRING CODE ERHALTEN 💖  ') + '\n' +
                chalk.gray('─────────────────────────────────') + '\n\n' +
                chalk.white('  Code: ') + chalk.bgMagenta.black.bold('  ' + code + '  ') + '\n\n' +
                chalk.gray('  WhatsApp → Verknüpfte Geräte\n') +
                chalk.gray('  → Gerät verknüpfen → Code eingeben 🌸'),
                { padding: 1, margin: { top: 1, bottom: 1, left: 2, right: 2 }, borderStyle: 'double', borderColor: 'magenta' }
            ));
        } catch (e) {
            spinner.fail(chalk.red('💔 Fehler beim Pairing: ' + e.message));
        }
    }

    // Commands laden
    console.log(chalk.magenta('\n  ╔══════════════════════════════════╗'));
    console.log(chalk.magenta('  ║  ') + chalk.white.bold('💖 LADY NOXIS COMMANDS LADEN 🌸') + chalk.magenta('  ║'));
    console.log(chalk.magenta('  ╚══════════════════════════════════╝\n'));
    loadCommands();

    // Connection events
    sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log(chalk.red('\n  [!] 💔 LADY NOXIS — Verbindung getrennt'));
            if (shouldReconnect) {
                console.log(chalk.yellow('  [→] 🌸 Neuverbindung...'));
                await sleep(3000);
                startBot(true);
            } else {
                console.log(chalk.red('  [✗] 💔 Ausgeloggt. Session löschen und neu starten.'));
                process.exit(1);
            }
        } else if (connection === 'open') {
            console.log(
                '\n' + chalk.magenta('  ╔══════════════════════════════════════════╗') + '\n' +
                chalk.magenta('  ║  ') + chalk.white.bold('💖 LADY NOXIS ist online! 🌸') + chalk.magenta('            ║') + '\n' +
                chalk.magenta('  ╚══════════════════════════════════════════╝') + '\n'
            );
        }
    });

    sock.ev.on('creds.update', saveCreds);

    // ── Anti-Bot: leave if added by non-owner ───────────────────────────────
    sock.ev.on('group-participants.update', async ({ id, participants, action, author }) => {
        if (action !== 'add') return;
        const botJid = sock.user?.id;
        if (!botJid) return;
        const botNum = botJid.replace(/[^0-9]/g, '');
        const isBotAdded = participants.some(p => p.replace(/[^0-9]/g, '') === botNum);
        if (!isBotAdded) return;

        const authorNum = (author || '').replace(/[^0-9]/g, '');
        const isOwner = global.OWNER_NUMBERS.includes(authorNum) || global.OWNER_LIDS.map(l => l.replace(/[^0-9]/g, '')).includes(authorNum);
        if (isOwner) return;

        // Not added by owner — leave
        try {
            await sock.sendMessage(id, { text: '🌸 Ich wurde nicht von einem Owner hinzugefügt~ Ich verlasse die Gruppe. 💔' });
            await sleep(1000);
            await sock.groupLeave(id);
            console.log(chalk.yellow(`  [ANTI-BOT] 🌸 Gruppe verlassen (nicht von Owner hinzugefügt): ${id}`));
        } catch (e) {
            console.error(chalk.red(`  [ANTI-BOT] 💔 Fehler: ${e.message}`));
        }
    });

    // ── Message handler ──────────────────────────────────────────────────────
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;

        for (const msg of messages) {
            if (!msg.message) continue;

            const from   = msg.key.remoteJid;
            const isGroup = from.endsWith('@g.us');
            const fromMe = msg.key.fromMe || false;
            const rawSender = isGroup ? (msg.key.participant || from) : from;
            const sender = rawSender;
            const senderNum = sender.replace('@s.whatsapp.net', '').replace('@lid', '').replace(/[^0-9]/g, '') || 'unknown';
            const pushName = msg.pushName || senderNum;

            // Bot selbst = immer Owner
            if (fromMe && !global.OWNER_NUMBERS.includes(senderNum)) {
                global.OWNER_NUMBERS.push(senderNum);
            }

            const body =
                msg.message?.conversation ||
                msg.message?.extendedTextMessage?.text ||
                msg.message?.imageMessage?.caption ||
                msg.message?.videoMessage?.caption || '';

            // ── Banned check ──────────────────────────────────────────────────
            try {
                const { isBanned } = require('./modules/banned');
                if (isBanned(sender) && body.startsWith('.')) {
                    await sock.sendMessage(from, { text: '🚫 Du bist vom Bot gebannt~ 💔' }, { quoted: msg });
                    continue;
                }
            } catch {}

            // ── Antilink ──────────────────────────────────────────────────────
            if (isGroup) {
                try {
                    const antilink = require('./modules/antilink');
                    const { getRole } = require('./modules/roles');
                    if (antilink.isEnabled(from) && body) {
                        const role = getRole(sender);
                        if (!['owner', 'admin'].includes(role) && antilink.containsLink(body)) {
                            await sock.sendMessage(from, { delete: msg.key });
                            const warnCount = antilink.addWarn(from, sender);
                            if (warnCount >= antilink.KICK_THRESHOLD) {
                                antilink.resetWarn(from, sender);
                                await sock.sendMessage(from, {
                                    text: `🚫 @${senderNum} wurde wegen ${antilink.KICK_THRESHOLD} Link-Verwarnungen gekickt.`,
                                    mentions: [sender]
                                });
                                try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
                            } else {
                                await sock.sendMessage(from, {
                                    text: `⚠️ @${senderNum} — Keine Links erlaubt! Verwarnung *${warnCount}/${antilink.KICK_THRESHOLD}*.`,
                                    mentions: [sender]
                                });
                            }
                            continue;
                        }
                    }
                } catch {}
            }

            // ── Antimedia ──────────────────────────────────────────────────────
            if (isGroup) {
                try {
                    const antimedia = require('./modules/antimedia');
                    const { getRole } = require('./modules/roles');
                    if (antimedia.isEnabled(from) && antimedia.isMediaMessage(msg)) {
                        const role = getRole(sender);
                        if (!['owner', 'admin'].includes(role)) {
                            await sock.sendMessage(from, { delete: msg.key });
                            const warnCount = antimedia.addWarn(from, sender);
                            if (warnCount >= antimedia.KICK_THRESHOLD) {
                                antimedia.resetWarn(from, sender);
                                await sock.sendMessage(from, {
                                    text: `🚫 @${senderNum} wurde wegen ${antimedia.KICK_THRESHOLD} Medien-Verwarnungen gekickt.`,
                                    mentions: [sender]
                                });
                                try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
                            } else {
                                await sock.sendMessage(from, {
                                    text: `🖼️ @${senderNum} — Keine Bilder/Videos erlaubt! Verwarnung *${warnCount}/${antimedia.KICK_THRESHOLD}*.`,
                                    mentions: [sender]
                                });
                            }
                            continue;
                        }
                    }
                } catch {}
            }

            // ── Command dispatch ─────────────────────────────────────────────
            if (!body.startsWith('.')) continue;

            const [rawCmd, ...args] = body.slice(1).trim().split(/\s+/);
            const cmdName = rawCmd.toLowerCase();

            const cmd = commands.get(cmdName);
            if (!cmd) continue;

            try {
                await cmd.execute(sock, msg, args, { from, sender, senderNum, pushName, isGroup, commands });
            } catch (e) {
                console.error(chalk.red(`  [CMD ERROR] ${cmdName}: ${e.message}`));
                await sock.sendMessage(from, { text: `💔 Oopsie~ Fehler beim Ausführen von .${cmdName}: ${e.message} 🌸` }, { quoted: msg });
            }
        }
    });
}

// ─────────────────────────────────────────────
//  ERROR HANDLING
// ─────────────────────────────────────────────
process.on('unhandledRejection', (reason) => {
    const msg = reason?.message || String(reason);
    if (
        msg.includes('rate-overlimit') ||
        msg.includes('Connection Failure') ||
        msg.includes('Stream Errored') ||
        msg.includes('write EPIPE') ||
        msg.includes('read ECONNRESET') ||
        msg.includes('socket hang up') ||
        msg.includes('EventEmitter') ||
        msg.includes('prekey') ||
        msg.includes('Closing open session')
    ) return;
    console.error(chalk.red('  [💖 LADY NOXIS] unhandledRejection:'), msg);
});
process.on('uncaughtException', (err) => {
    console.error(chalk.red('  [💖 LADY NOXIS] uncaughtException:'), err.message);
    // Nicht crashen — Bot läuft weiter
});

startBot();
