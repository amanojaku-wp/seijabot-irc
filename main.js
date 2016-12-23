/**
 * @name SeijaBot version 0.1.0
 *
 * @fileoverview 主程序
 *
 * License: GPLv3
 */

'use strict';

const irc = require('irc');
const Telegraf = require('telegraf');

const IRCMessageHandler = require('./lib/handlers/IRCMessageHandler.js');
const TelegramMessageHandler = require('./lib/handlers/TelegramMessageHandler.js');
const BridgeHandler = require('./lib/handlers/BridgeHandler.js');

const https = require('https');
const proxy = require('./lib/proxy.js');

const CONFIG = require('./config.js');
const { parseTgBot, log } = require('./lib/misc.js');

// TODO 完善代理设置
let myagent = https.globalAgent;

if (CONFIG.PROXY && CONFIG.PROXY.HOST) {
    myagent = new proxy.HttpsProxyAgent({
        proxyHost: CONFIG.PROXY.HOST,
        proxyPort: CONFIG.PROXY.PORT,
    });
}

// 启动机器人
log('Starting (IRC & Telegram)...');

const ircClient = new irc.Client(CONFIG.SERVER, CONFIG.NICK, CONFIG.OPTIONS);
const app = new Telegraf(CONFIG.TG_BOT_TOKEN, {
    telegram: {
        agent: myagent
    },
    username: CONFIG.TG_BOT_NAME,
});

// 加入消息处理器
const ircHandler = new IRCMessageHandler(ircClient, {
    silent: CONFIG.silent,
    processForwardBot: CONFIG.parseTgBot,
    parseTgBot: parseTgBot,
    commandPrefixes: '@!',
});
const telegramHandler = new TelegramMessageHandler(app, {
    username: CONFIG.TG_BOT_NAME,
});
const bridge = new BridgeHandler(ircHandler, telegramHandler, CONFIG.GROUPMAP);

require('./lib/processors/eval.js').processor
    .attachTo(ircHandler, { useEval: true })
    .attachTo(telegramHandler, { useEval: false });

require('./lib/processors/pia.js').processor
    .attachTo(ircHandler, { preventBotwar: true })
    .attachTo(telegramHandler);

require('./lib/processors/wiki.js').processor
    .attachTo(ircHandler, { simp: true })
    .attachTo(telegramHandler);

// IRC专用
require('./lib/processors/ping-irc.js').attachTo(ircHandler);
require('./lib/processors/pm-irc.js').attachTo(ircHandler);

// Telegram专用
require('./lib/processors/pm-tg.js').attachTo(telegramHandler);
require('./lib/processors/showadmins-tg.js').attachTo(telegramHandler);
// require('./lib/processors/parenbot.js').processor.attach();

// IRC-Telegram互联用
require('./lib/processors/awaynotify-br.js').attachTo(bridge, {
    span: CONFIG.awaySpan,
});
require('./lib/processors/ircquery-br.js').attachTo(bridge);
// require('./lib/processors/message-sync-br.js').attachTo(bridge);

// 记录IRC机器人登录情况
ircClient.on('registered', (message) => {
    log('Registered.');
});

ircClient.on('join', (channel, nick, message) => {
    if (nick === ircClient.nick) {
        log(`Join channel: ${channel} as ${nick}`);
    }
});

ircClient.on('error', (message) => {
    log(`IRCBot Error: ${message.command}`, true);
});

// 启动Telegram机器人
app.startPolling();

app.catch((err) => {
    log(`TgBot Error: ${err.message}`, true);
});
