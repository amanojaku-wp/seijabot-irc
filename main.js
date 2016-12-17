/**
 * @name SeijaBot version 0.1.0
 *
 * @fileoverview 主程序
 *
 * License: GPLv3
 */

'use strict';

const irc = require('irc');
const CONFIG = require('./config.js');
const { parseTgBot, log } = require('./lib/misc.js');

/*
 * IRC 部分
 */
log('Logging...');
const client = new irc.Client(CONFIG.SERVER, CONFIG.NICK, CONFIG.OPTIONS);

// 处理转发机器人的消息
client.addListener('message', function (from, to, text, message) {
    // 在频道内保持沉默
    if (CONFIG.silent) {
        to = client.nick;
    }

    if (CONFIG.parseTgBot) {
        let {nick, text: newtext} = parseTgBot(from, text);
        client.emit('message_tgbot', nick, to, newtext, message);
    } else {
        client.emit('message_tgbot', from, to, text, message);
    }
});

/**
 * 各种事件处理程序
 */
// ping
require('./lib/handlers/ping.js')(client);
// 监视五分钟内说过话然后跑掉的人
//require('./lib/handlers/monitor.js')(client, CONFIG.awaySpan);
// Eval
// 禁止低版本node使用该功能，否则一定会死得很难看……
require('./lib/handlers/eval.js')(client);
// pia & mua
require('./lib/handlers/pia.js')(client);
// 括号
require('./lib/handlers/parenbot.js')(client);
// 维基百科事务
require('./lib/handlers/wiki.js')(client);
// 提醒私聊者“我是机器人”
require('./lib/handlers/pmwarn.js')(client);

/**
 * 记录机器人登录情况
 */
client.on('registered', (message) => {
    log('Registered.');
});

client.on('join', (channel, nick, message) => {
    if (nick === client.nick) {
        log(`Join channel: ${channel} as ${nick}`);
    }
});

client.on('error', (message) => {
    log(`ERROR: ${message.command}`, true);
});


/*
 * Telegram 部分
 */
const Telegraf = require('telegraf');

const app = new Telegraf(CONFIG.BOT_TOKEN, {
    username: CONFIG.BOT_NAME
});

require('./lib/handlers-tg/eval.js')(app);
require('./lib/handlers-tg/pia.js')(app);
require('./lib/handlers-tg/wiki.js')(app);

/*
 * IRC-Telegram 互联部分
 */
const bridge = require('./lib/bridge.js')({
    irc: client,
    telegram: app,
    map: CONFIG.GROUPMAP,
});
require('./lib/handlers-tg/monitor.js')(bridge, CONFIG.awaySpan);
require('./lib/handlers-tg/ircquery.js')(bridge);
//require('./lib/handlers-tg/test.js')(bridge);

app.startPolling();
