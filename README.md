# CaféShare — Telegram file sharing

## Important limits
This starter is deliberately capped at **4 MB per file** because Vercel Functions have a request-body limit (commonly 4.5 MB). Telegram Bot API's standard `getFile` download limit is 20 MB, while `sendDocument` supports uploads up to 50 MB. This Vercel-only upload path therefore cannot safely offer 20–50 MB uploads. Do not advertise unlimited GB.

The generated share URL remains the same and obtains a fresh Telegram file path at download time. It works only while the Telegram message/file remains available and the bot token/account remain active. There is no automatic expiry feature in this starter, but it is not a guarantee of permanent archival.

## Deploy
1. Create a new GitHub repository and upload these files.
2. Import the repository into Vercel.
3. In Vercel → Project → Settings → Environment Variables, add:
   - `TELEGRAM_BOT_TOKEN` = your newly regenerated bot token
   - `TELEGRAM_CHAT_ID` = your Telegram chat ID
4. Redeploy the project.
5. Open the deployed site and upload a small test file.

## Telegram setup
1. Open Telegram and start a chat with your bot.
2. Send `/start` to the bot.
3. Make sure the `TELEGRAM_CHAT_ID` is the chat where the bot can send documents. For a private chat, the user must first start the bot. A numeric user ID is not always interchangeable with a group/channel chat ID.
4. Never put the bot token in `public/index.html`, JavaScript, or a public GitHub repository.

## Files
- `public/index.html` — coffee-themed website
- `api/upload.js` — receives a file and sends it to Telegram
- `api/download.js` — refreshes Telegram's file path and streams the download
- `vercel.json` — function configuration

## Notes
- Share URLs contain a Telegram `file_id`. Treat them as public bearer links: anyone with the link can download the file.
- The bot chat acts as storage. Deleting the message or losing bot access can break the link.
- This is a basic starter, not an unlimited storage service. For larger files, use a dedicated object-storage provider and resumable uploads.
