import { Client, GatewayIntentBits } from 'discord.js';
import { GoogleGenAI } from '@google/genai';

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const DISCORD_TOKEN = process.env.DISCORD_TOKEN;

client.once('ready', () => {
    console.log(`🤖 Bot basariyla aktif oldu: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    if (message.mentions.has(client.user) || message.channel.type === 1) {
        try {
            const cleanMessage = message.content.replace(/<@!\d+>|<@\d+>/g, '').trim();
            
            if (!cleanMessage) {
                return message.reply("Merhaba! Bana bir seyler sorabilirsin. 🚀");
            }

            await message.channel.sendTyping();

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: cleanMessage,
            });

            const replyText = response.text || "Uzgunum, bir cevap uretemedim.";
            if (replyText.length > 2000) {
                await message.reply(replyText.substring(0, 1999));
            } else {
                await message.reply(replyText);
            }

        } catch (error) {
            console.error("Hata olustu:", error);
            await message.reply("⚠️ Yapay zekaya baglanirken bir hata olustu, lutfen tekrar dene.");
        }
    }
});

client.login(DISCORD_TOKEN);
