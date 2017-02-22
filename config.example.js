/**
 * @name 机器人设置
 */

module.exports = {
    // IRC 机器人
    SERVER: 'irc.freenode.net',
    NICK: 'SeijaBot',       // IRC机器人，不使用的话请留空
    OPTIONS: {
        channels: ['#seijabot'],
        userName: 'seijabot',
        realName: 'seija',
        autoRejoin: true,
        secure: true,
        port: 6697,
        floodProtection: true,
        floodProtectionDelay: 300,
        encoding: 'UTF-8'
    },
    PROXY: {
        HOST: '127.0.0.1',  // 不使用代理请留空
        PORT: 7777
    },

    // Telegram 机器人
    TG_BOT_TOKEN: '',       // Telegram机器人，不使用的话请留空
    TG_BOT_NAME: '',

    // IRC-Telegram 互联
    GROUPMAP: {             // IRC频道和Telegram群组的对应关系
        '#seijabot': -0,    // IRC频道（请用小写）和Telegram的groupid（请用负数）。
    },


    // 其他功能设置
    parseTgBot: true,       // 是否处理转发机器人的内容
    silent: false,          // 在频道内保持沉默
    awaySpan: 300,          // 有人在频道说话，让机器人在多长时间内离开发出提醒。0或负数为不提醒。

};
