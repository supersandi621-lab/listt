require("dotenv").config();

const {
    Client,
    GatewayIntentBits,
    PermissionsBitField
} = require("discord.js");

const fs = require("fs");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

let data = {
    channel: null,
    anggota: []
};

if (fs.existsSync("data.json")) {
    data = JSON.parse(fs.readFileSync("data.json"));
}

function save() {
    fs.writeFileSync("data.json", JSON.stringify(data, null, 2));
}

client.once("ready", () => {
    console.log(`${client.user.tag} online!`);
});

client.on("messageCreate", async (msg) => {

    if (msg.author.bot) return;

    const args = msg.content.split(" ");
    const cmd = args.shift().toLowerCase();

    if (cmd === "!setchannel") {

        if (!msg.member.permissions.has(PermissionsBitField.Flags.Administrator))
            return msg.reply("Khusus admin.");

        data.channel = msg.channel.id;
        save();

        msg.reply("Channel daftar anggota berhasil disimpan.");
    }

    if (cmd === "!tambah") {

        if (!msg.member.permissions.has(PermissionsBitField.Flags.Administrator))
            return;

        const nama = args.join(" ");

        if (!nama) return msg.reply("Contoh: !tambah Sandi");

        data.anggota.push(nama);
        save();

        msg.reply(`${nama} berhasil ditambahkan.`);
    }

    if (cmd === "!hapus") {

        if (!msg.member.permissions.has(PermissionsBitField.Flags.Administrator))
            return;

        const nama = args.join(" ");

        data.anggota = data.anggota.filter(x => x.toLowerCase() !== nama.toLowerCase());

        save();

        msg.reply(`${nama} berhasil dihapus.`);
    }

    if (cmd === "!clear") {

        if (!msg.member.permissions.has(PermissionsBitField.Flags.Administrator))
            return;

        data.anggota = [];
        save();

        msg.reply("Daftar anggota dikosongkan.");
    }

    if (cmd === "!list") {

        if (!data.channel)
            return msg.reply("Gunakan !setchannel dulu.");

        const channel = client.channels.cache.get(data.channel);

        if (!channel)
            return msg.reply("Channel tidak ditemukan.");

        let text = "📋 **DAFTAR ANGGOTA**\n\n";

        if (data.anggota.length === 0) {
            text += "Belum ada anggota.";
        } else {
            data.anggota.forEach((x, i) => {
                text += `${i + 1}. ${x}\n`;
            });

            text += `\nTotal Anggota: ${data.anggota.length}`;
        }

        channel.send(text);
    }

});

client.login(process.env.TOKEN);
