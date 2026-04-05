const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionsBitField,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  Events
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// ===== CONFIG =====
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;
const TOKEN = process.env.TOKEN;
console.log("TOKEN:", process.env.TOKEN);
const CATEGORY_ID = '1489874451070849078';
const CATEGORIES = {
  police: '1490227842083192893',
  metro: '1490228062804119673',
  sheriff: '1490228007930171444',
  state: '1490227901201911858',
  highway: '1490227950484717718',
  fire: '1490228347995815969',
  civ: '1490228419227815978',

  deptsupport: '1490232810496196639',
  generalsupport: '1489874455839641680',
  reportmember: '1490233116688908359'
};

const PANEL_CHANNELS = {
  apply: '1490187586449313983',
  tickets: '1489874455587979312'
};

// ===== ROLES =====
const ROLES = {
  police: ['1489874449728536671'],
  metro: ['1490216148371902474'],
  sheriff: ['1489874449741123755'],
  state: ['1490217133773422743'],
  highway: ['1489874449728536675'],
  fire: ['1489874449674276953'],
  civ: ['1489874449598644366'],

  deptsupport: ['1489874449795907627', '1489874449795907632'],
  generalsupport: ['1489874449795907627', '1489874449795907632'],
  reportmember: ['1489874449795907627', '1489874449795907632']
};

// ===== FORMS =====
const FORMS = {
  police: 'https://docs.google.com/forms/d/e/YOUR_POLICE_FORM/viewform',
  metro: 'https://docs.google.com/forms/d/e/YOUR_METRO_FORM/viewform',
  sheriff: 'https://docs.google.com/forms/d/e/YOUR_SHERIFF_FORM/viewform',
  state: 'https://docs.google.com/forms/d/e/YOUR_STATE_FORM/viewform',
  highway: 'https://docs.google.com/forms/d/e/YOUR_HIGHWAY_FORM/viewform',
  fire: 'https://docs.google.com/forms/d/e/YOUR_FIRE_FORM/viewform',
  civ: 'https://docs.google.com/forms/d/e/YOUR_CIV_FORM/viewform',

  deptsupport: 'Please explain your department issue clearly here.',
  generalsupport: 'Please explain your support issue clearly here.',
  reportmember: 'Please include the member name, what happened, and any evidence.'
};

// ===== LABELS =====
const LABELS = {
  police: 'Valley Police Department',
  metro: 'Valley State Metro Police Department',
  sheriff: "Valley County Sheriff's Office",
  state: 'Valley State Police Department',
  highway: 'Valley State Highway Patrol Department',
  fire: 'Valley State Fire/EMS Department',
  civ: 'Valley State Civillian OPS',

  deptsupport: 'Any Department Support',
  generalsupport: 'General Support',
  reportmember: 'Report a Member'
};

client.once(Events.ClientReady, () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on(Events.InteractionCreate, async interaction => {
  try {
    // ================= BUTTON HANDLER =================
    if (interaction.isButton()) {
      if (interaction.customId === 'close_ticket') {
        await interaction.reply({ content: 'Closing ticket...', ephemeral: false });

        setTimeout(() => {
          interaction.channel.delete().catch(console.error);
        }, 3000);

        return;
      }

      const type = interaction.customId;

      if (!ROLES[type] || !LABELS[type]) {
        return interaction.reply({
          content: 'This ticket type is not set up.',
          ephemeral: true
        });
      }

      const roleIds = ROLES[type];
      const label = LABELS[type];
      const formLink = FORMS[type] || 'Please provide details below.';

      const username = interaction.user.username
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

      const existing = interaction.guild.channels.cache.find(
        ch => ch.name === `${type}-${username}`
      );

      if (existing) {
        return interaction.reply({
          content: `You already have an open ticket: ${existing}`,
          ephemeral: true
        });
      }

      const channel = await interaction.guild.channels.create({
        name: `${type}-${username}`,
        type: ChannelType.GuildText,
        parent: CATEGORIES[type],
        permissionOverwrites: [
          {
            id: interaction.guild.id,
            deny: [PermissionsBitField.Flags.ViewChannel]
          },
          {
            id: interaction.user.id,
            allow: [PermissionsBitField.Flags.ViewChannel]
          },
          ...roleIds.map(role => ({
            id: role,
            allow: [PermissionsBitField.Flags.ViewChannel]
          }))
        ]
      });

      const embed = new EmbedBuilder()
        .setTitle(`${label} Ticket`)
        .setDescription(
          `Welcome ${interaction.user}

Please complete or explain below:

${formLink}`
        )
        .setColor(0x2b2d31);

      const closeRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('close_ticket')
          .setLabel('Close Ticket')
          .setStyle(ButtonStyle.Danger)
      );

      await channel.send({
        content: `${interaction.user} ${roleIds.map(id => `<@&${id}>`).join(' ')}`,
        embeds: [embed],
        components: [closeRow]
      });

      await interaction.reply({
        content: `Ticket created: ${channel}`,
        ephemeral: true
      });

      return;
    }

    // ================= COMMAND HANDLER =================
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === 'panel') {
        const embed = new EmbedBuilder()
          .setTitle('Department Applications')
          .setDescription('Select a department to apply for')
          .setColor(0xf1c40f);

        const row1 = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('police').setLabel('Valley Police Department').setStyle(ButtonStyle.Primary),
          new ButtonBuilder().setCustomId('metro').setLabel('Metro Police').setStyle(ButtonStyle.Primary),
          new ButtonBuilder().setCustomId('sheriff').setLabel('Sheriff').setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId('state').setLabel('State Police').setStyle(ButtonStyle.Primary),
          new ButtonBuilder().setCustomId('highway').setLabel('Highway Patrol').setStyle(ButtonStyle.Secondary)
        );

        const row2 = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('fire').setLabel('Fire / EMS').setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId('civ').setLabel('Civilian Ops').setStyle(ButtonStyle.Success)
        );

        await interaction.channel.send({
          embeds: [embed],
          components: [row1, row2]
        });

        await interaction.deferReply({ ephemeral: true });
        await interaction.deleteReply();
        return;
      }

      if (interaction.commandName === 'supportpanel') {
        const embed = new EmbedBuilder()
          .setTitle('Department 24/7 Support')
          .setDescription('Please select the correct ticket type')
          .setColor(0xf1c40f);

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('deptsupport')
            .setLabel('Any Department Support')
            .setStyle(ButtonStyle.Secondary)
        );

        await interaction.channel.send({
          embeds: [embed],
          components: [row]
        });

        await interaction.deferReply({ ephemeral: true });
        await interaction.deleteReply();
        return;
      }

      if (interaction.commandName === 'generalpanel') {
        const embed = new EmbedBuilder()
          .setTitle('Department General Tickets')
          .setDescription('General support or report a member')
          .setColor(0xf1c40f);

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('generalsupport')
            .setLabel('General Support')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId('reportmember')
            .setLabel('Report a Member')
            .setStyle(ButtonStyle.Danger)
        );

        await interaction.channel.send({
          embeds: [embed],
          components: [row]
        });

        await interaction.deferReply({ ephemeral: true });
        await interaction.deleteReply();
        return;
      }

      if (interaction.commandName === 'setup-panels') {
        const applyChannel = interaction.guild.channels.cache.get(PANEL_CHANNELS.apply);
        const ticketChannel = interaction.guild.channels.cache.get(PANEL_CHANNELS.tickets);

        if (!applyChannel || !ticketChannel) {
          return interaction.reply({
            content: 'Panel channels are not set correctly.',
            ephemeral: true
          });
        }

        const appEmbed = new EmbedBuilder()
          .setTitle('Department Applications')
          .setDescription('Select a department to apply for')
          .setColor(0xf1c40f);

        const appRow1 = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('police').setLabel('Valley Police Department').setStyle(ButtonStyle.Primary),
          new ButtonBuilder().setCustomId('metro').setLabel('Metro Police').setStyle(ButtonStyle.Primary),
          new ButtonBuilder().setCustomId('sheriff').setLabel('Sheriff').setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId('state').setLabel('State Police').setStyle(ButtonStyle.Primary),
          new ButtonBuilder().setCustomId('highway').setLabel('Highway Patrol').setStyle(ButtonStyle.Secondary)
        );

        const appRow2 = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('fire').setLabel('Fire / EMS').setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId('civ').setLabel('Civilian Ops').setStyle(ButtonStyle.Success)
        );

        await applyChannel.send({
          embeds: [appEmbed],
          components: [appRow1, appRow2]
        });

        const supportEmbed = new EmbedBuilder()
          .setTitle('Department 24/7 Support')
          .setDescription('Please select the correct ticket type')
          .setColor(0xf1c40f);

        const supportRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('deptsupport')
            .setLabel('Any Department Support')
            .setStyle(ButtonStyle.Secondary)
        );

        await ticketChannel.send({
          embeds: [supportEmbed],
          components: [supportRow]
        });

        const generalEmbed = new EmbedBuilder()
          .setTitle('Department General Tickets')
          .setDescription('General support or report a member')
          .setColor(0xf1c40f);

        const generalRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('generalsupport')
            .setLabel('General Support')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId('reportmember')
            .setLabel('Report a Member')
            .setStyle(ButtonStyle.Danger)
        );

        await ticketChannel.send({
          embeds: [generalEmbed],
          components: [generalRow]
        });

        await interaction.reply({
          content: 'Panels successfully posted.',
          ephemeral: true
        });
        return;
      }
    }
  } catch (err) {
    console.error(err);
  }
});

client.login(TOKEN);