/**
 * 机器人设置
 *
 * 说明：parseTgBot 用于识别转发机器人的消息并获取真正的昵称。如果没有转发机器人，可以将其削除。
 */

module.exports = {
    SERVER: 'irc.freenode.net',
    NICK: 'SeijaBot',
    OPTIONS: {
        channels: ['#seijabot'],
        userName: 'seijabot',
        realName: 'seija',
        autoRejoin: true,
        secure: true,
        port: 6697,
        floodProtection: true,
        encoding: 'UTF-8'
    },
    parseTgBot: function (nick, text) {
        if (nick === 'tgBot-zhwiki') {
            var match = text.match(/^<(.*?)> (.*)$/);
            if (match) {
                return { nick: '@' + match[1], text: match[2] };
            }
        }
        return { nick: nick, text: text };
    }
};
