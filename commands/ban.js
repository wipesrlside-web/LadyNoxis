'use strict';

const name        = 'ban';
const description = 'Bannt einen User aus allen Gruppen';

function clean(jid) {
    return String(jid || '').split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
}

async function resolveJid(sock, num) {
    try {
        const all = await sock.groupFetchAllParticipating();
        for (const meta of Object.values(all)) {
            const found = meta.participants.find(p => clean(p.id) === num);
            if (found) return found.id;
        }
    } catch {}
    return `${num}@s.whatsapp.net`;
}

async function execute({ sock, msg, from, args, sender, senderNum, isGroup }) {
    const { getRole }                    = require('../modules/roles');
    const { addBan, isBanned, cleanNum } = require('../modules/banned');

    // Berechtigung
    const role = getRole(sender);
    if (!['owner', 'admin', 'moderator'].includes(role)) {
        return sock.sendMessage(from, {
            text: `❌ *Keine Berechtigung*\n\nNur Admins und Moderatoren können User bannen.`
        }, { quoted: msg });
    }

    // Ziel ermitteln
    const ctx               = msg.message?.extendedTextMessage?.contextInfo;
    const mentionedJid      = ctx?.mentionedJid?.[0];
    const quotedParticipant = ctx?.participant;

    let targetJid = mentionedJid || quotedParticipant;
    let remainingArgs = [...(args || [])];

    if (!targetJid && remainingArgs[0]) {
        const raw = remainingArgs[0].replace(/[^0-9]/g, '');
        if (raw.length > 5) {
            targetJid = raw + '@s.whatsapp.net';
            remainingArgs = remainingArgs.slice(1);
        }
    }

    if (!targetJid) {
        return sock.sendMessage(from, {
            text: [`🔨 *BAN*`, ``, `Nutzung:`, `› *.ban* — Reply`, `› *.ban @user [Grund]*`, `› *.ban [Nummer] [Grund]*`].join('\n')
        }, { quoted: msg });
    }

    const targetNum = clean(targetJid);

    if (targetNum === senderNum) {
        return sock.sendMessage(from, { text: `❌ Du kannst dich nicht selbst bannen.` }, { quoted: msg });
    }

    // ── ABSOLUTER TEAM-SCHUTZ: Niemand kann Team-Mitglieder bannen ──
    const { getRole: getTargetRole } = require('../modules/roles');
    const targetRole = getTargetRole(targetJid);

    if (targetRole !== 'user') {
        const roleNames = { owner: 'Owner', admin: 'Admin', moderator: 'Moderator', supporter: 'Supporter' };
        return sock.sendMessage(from, {
            text: [
                `🛡️ *TEAM-SCHUTZ*`,
                ``,
                `❌ *${roleNames[targetRole] || 'Team-Mitglied'}* können niemals gebannt werden!`,
                ``,
                `👤 @${targetNum} ist Teil des Teams und geschützt.`,
            ].join('\n'),
            mentions: [targetJid]
        }, { quoted: msg });
    }

    if (isBanned(targetJid)) {
        return sock.sendMessage(from, {
            text: `⚠️ @${targetNum} ist bereits gebannt.`,
            mentions: [targetJid]
        }, { quoted: msg });
    }

    const reason = remainingArgs.filter(a => !a.startsWith('@')).join(' ').trim() || 'Kein Grund angegeben';
    addBan(targetJid, sender, reason);

    let echteJid = await resolveJid(sock, targetNum);
    let adminJid = await resolveJid(sock, senderNum);

    const statusMsg = await sock.sendMessage(from, {
        text: [`🔨 *BAN*`, ``, `👤 @${targetNum}`, `📋 Grund › ${reason}`, ``, `⏳ Entferne aus allen Gruppen...`].join('\n'),
        mentions: [echteJid]
    }, { quoted: msg });

    // Aus ALLEN Gruppen kicken — kein Admin-Check, einfach versuchen
    let kicked = 0;
    let failed = 0;
    const groups = [];

    try {
        const allGroups = await sock.groupFetchAllParticipating();

        for (const [groupId, groupData] of Object.entries(allGroups)) {
            const participants = groupData.participants || [];

            // User in dieser Gruppe? Suche nach reiner Nummer
            const kandidat = participants.find(p => clean(p.id) === targetNum);
            if (!kandidat) continue;

            // Echte JID aus Gruppe
            const realTargetJid = kandidat.id;
            if (echteJid.endsWith('@s.whatsapp.net')) echteJid = realTargetJid;

            // Einfach kicken — kein Admin-Check
            // Klappt es nicht, wird überspringen
            try {
                await sock.groupParticipantsUpdate(groupId, [realTargetJid], 'remove');
                kicked++;
                groups.push(groupData.subject || groupId);
            } catch {
                failed++;
            }

            await new Promise(r => setTimeout(r, 300));
        }
    } catch (e) {
        console.error('[BAN] Fehler:', e.message);
    }

    const groupList = groups.length > 0
        ? `\n\n📍 Gruppen:\n` + groups.slice(0, 5).map(g => `› ${g}`).join('\n')
          + (groups.length > 5 ? `\n› ... und ${groups.length - 5} weitere` : '')
        : '';

    await sock.sendMessage(from, {
        text: [
            `✅ *BAN AUSGEFÜHRT*`,
            ``,
            `👤 @${targetNum}`,
            `📋 Grund › ${reason}`,
            `👮 Von › @${senderNum}`,
            ``,
            kicked > 0
                ? `📊 Aus *${kicked}* Gruppe(n) entfernt`
                : `📋 User war in keiner erreichbaren Gruppe`,
            failed > 0 ? `⚠️ *${failed}* Gruppe(n) nicht erreichbar` : ``,
            groupList
        ].filter(l => l !== '').join('\n'),
        mentions: [echteJid, adminJid],
        edit: statusMsg.key
    }).catch(() => {});
}

module.exports = { name, description, execute };
