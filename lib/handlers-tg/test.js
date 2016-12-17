/*
 * @name 测试Telegram-IRC互联
 */

module.exports = (bridge) => {
    bridge.irc.addListener('message', (from, to, text) => {
        if (to !== bridge.irc.nick) {
            bridge.sendToTelegram(to, `[${from}] ${text}`);
        }
    });

    bridge.telegram.on('text', (ctx) => {
        if (ctx.message && (ctx.chat.type === 'group' || ctx.chat.type === 'supergroup')) {
            let nick;
            if (ctx.message.from.username) {
                nick = ctx.message.from.username;
            } else {
                nick = `${ctx.message.from.first_name} ${ctx.message.from.last_name}`;
            }

            bridge.sendToIRC(ctx.chat.id, `[${nick}] ${ctx.message.text}`);
//            console.log(ctx.message);
//            console.log(ctx.chat);
//            console.log(ctx.from);
        }
    });
};
