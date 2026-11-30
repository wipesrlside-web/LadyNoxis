# LADY NOXIS — Deployment Guide

## Server Requirements
- Node.js >= 18
- npm
- pm2 (`npm install -g pm2`)

## Deploy on Linux Server

```bash
# 1. Upload project files (via git or scp)
cd /root
git clone <your-repo-url> lady-noxis
cd lady-noxis

# 2. Install dependencies
npm install

# 3. Start with PM2
pm2 start index.js --name "lady-noxis"
pm2 save
pm2 startup  # run the printed command to auto-start on reboot

# 4. Pair with WhatsApp
# When first started, the bot asks for a phone number.
# Enter your WhatsApp number (with country code, no +).
# Then open WhatsApp → Linked Devices → Link a Device → enter the pairing code.
pm2 logs lady-noxis  # watch the logs to see the pairing code
```

## Useful PM2 Commands

```bash
pm2 status              # check if running
pm2 logs lady-noxis    # view logs
pm2 restart lady-noxis # restart bot
pm2 stop lady-noxis    # stop bot
pm2 delete lady-noxis  # remove from PM2
```

## Reset Session (re-pair)

```bash
pm2 stop lady-noxis
rm -rf session/
pm2 start lady-noxis
```

## Notes
- `session/` and `data/` are gitignored — never commit them
- The bot shares the same server as NOXIS but uses a **different** WhatsApp number
- Owner numbers are set in `index.js` under `OWNER KONFIGURATION`
