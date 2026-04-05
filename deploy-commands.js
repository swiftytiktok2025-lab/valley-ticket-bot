
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const TOKEN = 'MTQ5MDIwOTkwNTk5NzY0MzgyNg.GfJYiV.Zt94Zc7jl32jFOkp-5g_R-L0n_W0DqUUvBRhC4';
const CLIENT_ID = '1490209905997643826';
const GUILD_ID = '1489874449527476224';

const commands = [
  new SlashCommandBuilder()
    .setName('panel')
    .setDescription('Send ticket panel'),

  new SlashCommandBuilder()
    .setName('supportpanel')
    .setDescription('Send support panel'),

  new SlashCommandBuilder()
    .setName('generalpanel')
    .setDescription('Send general panel'),

  new SlashCommandBuilder()
    .setName('setup-panels')
    .setDescription('Post all panels to the correct channels')
].map(cmd => cmd.toJSON());const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  try {
    console.log('Registering commands...');
    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands }
    );
    console.log('Commands registered.');
  } catch (error) {
    console.error(error);
  }
})();