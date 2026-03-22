const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const axios = require('axios');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ]
});

const TOKEN = process.env.DISCORD_TOKEN;
const API_KEY = process.env.APEX_API_KEY;

client.once('ready', () => {
  console.log(`${client.user.tag} が起動しました！`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  if (message.content.startsWith('!apex')) {
    const args = message.content.split(' ');
    const player = args[1];
    const platform = args[2] || 'PC';

    if (!player) {
      message.reply('使い方: `!apex プレイヤー名 [PC/PS4/X1]`');
      return;
    }

    try {
      const res = await axios.get(`https://api.mozambiquehe.re/bridge?auth=${API_KEY}&player=${player}&platform=${platform}`);
      const data = res.data;
      const global = data.global;
      const realtime = data.realtime;

      const embed = new EmbedBuilder()
        .setColor('#FF6B00')
        .setTitle(`🎮 ${global.name} の戦績`)
        .addFields(
          { name: '🏆 ランク', value: `${global.rank.rankName} ${global.rank.rankDiv}`, inline: true },
          { name: '💎 RP', value: `${global.rank.rankScore}`, inline: true },
          { name: '⭐ レベル', value: `${global.level}`, inline: true },
          { name: '🎯 選択中のレジェンド', value: `${realtime.selectedLegend}`, inline: true },
        )
        .setFooter({ text: 'Apex Legends 戦績Bot' });

      message.reply({ embeds: [embed] });
    } catch (e) {
      console.log(e.response ? e.response.data : e.message);
      message.reply('戦績が取得できませんでした😢 プレイヤー名とプラットフォームを確認してください！');
    }
  }
});

client.login(TOKEN);