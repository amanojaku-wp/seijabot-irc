/*
 * @name 在Telegram查询IRC的信息
 */
'use strict';

const dns = require('dns');
const { random, log, formatDate, isIP } = require('../misc.js');
const wiki = require('../wikipedia.js');

const sortuser = (a, b) => {
    if (a.startsWith('(@)') && !b.startsWith('(@)')) {
        return -1;
    } else if (b.startsWith('(@)') && !a.startsWith('(@)')) {
        return 1;
    } else if (a.startsWith('(+)') && !b.startsWith('(+)')) {
        return -1;
    } else if (b.startsWith('(+)') && !a.startsWith('(+)')) {
        return 1;
    } else {
        return a.toLowerCase()<b.toLowerCase() ? -1 : 1;
    }
};

module.exports = (bridge) => {

    bridge.telegram.command('names', (ctx) => {
        if (!(ctx.chat && (ctx.chat.type === 'group' || ctx.chat.type === 'supergroup'))) {
            return ctx.reply('請在與 IRC 頻道互聯的 Telegram 群組中使用本命令。');
        }

        let chan = bridge.getChannel(ctx.chat.id);

        if (chan && bridge.irc.chans[chan]) {
            let users = bridge.irc.chans[chan].users;
            let userlist = [];

            for (let user in users) {
                if (users[user] !== '') {
                    userlist.push(`(${users[user]})${user}`);
                } else {
                    userlist.push(user);
                }
            }
            userlist.sort(sortuser);

            return ctx.reply(`Users on ${chan}: ${userlist.join(', ')}`, {
                reply_to_message_id: ctx.message.message_id,
            });
        } else {
            return ctx.reply('請在與 IRC 頻道互聯的 Telegram 群組中使用本命令。', {
                reply_to_message_id: ctx.message.message_id,
            });
        }
    });

    bridge.telegram.command('whois', (ctx) => {
        if (ctx.message) {
            let text = ctx.message.text;
            let [, , param] = text.match(/^\/\S*(\s+(.*?)\s*|\s*)$/) || [];

            if (param) {
                bridge.irc.whois(param, (info) => {
                    let output = [`${info.nick}: Unknown nick`];

                    if (info.user) {
                        output = [
                            `${info.nick} (${info.user}@${info.host})`,
                            `Server: ${info.server} (${info.serverinfo})`
                        ];

                        if (info.realname) {
                            output.push(`Realname: ${info.realname}`);
                        }

                        if (info.channels && info.channels.length > 0) {
                            output.push(`Channels: ${info.channels.join(', ')}`);
                        }

                        if (info.account) {
                            output.push(`${info.nick} ${info.accountinfo} ${info.account}`);
                        }
                    }

                    ctx.reply(output.join('\n'), {
                        reply_to_message_id: ctx.message.message_id,
                    });
                });
            } else {
                return ctx.reply('用法：/whois IRC暱称', {
                    reply_to_message_id: ctx.message.message_id,
                });
            }
        }
    });


    bridge.telegram.command('ipbe', (ctx) => {
        if (ctx.message) {
            let text = ctx.message.text;
            let [, , param] = text.match(/^\/\S*(\s+(.*?)\s*|\s*)$/) || [];

            const reply = (message) => {
                ctx.reply(message, {
                    reply_to_message_id: ctx.message.message_id,
                });
            };

            if (param) {
                bridge.irc.whois(param, function (info) {
                    let host = info.host;
                    if (host) {
                        // 提取IP
                        let [, x, y, z, w] = host.match(/(\d{1,3})\D+(\d{1,3})\D+(\d{1,3})\D+(\d{1,3})/) || [];
                        let ip = `${x}.${y}.${z}.${w}`;

                        const judge = (ip) => {
                            if (ip && isIP(ip)) {
                                wiki.showBlocked(ip, 'zh', function (localblock, globalblock, userexists) {
                                    if (userexists) {
                                        let output = [];
                                        if (localblock) {
                                            output.push(`User:${ip} 已被${localblock.by}封禁至` +
                                                formatDate(localblock.expiry, true) + '［' +
                                                localblock.reason + '］');
                                        }
                                        if (globalblock) {
                                            output.push(`${globalblock.address} 已被${globalblock.by}全域封禁至` +
                                                formatDate(globalblock.expiry, true));
                                        }
                                        if (!(localblock || globalblock)) {
                                            output = [`User:${ip} 現在並沒有被封禁`];
                                        }
                                        reply(output.join('\n'));
                                    } else {
                                        reply('未知錯誤');
                                    }
                                }, ()=>{});
                            } else {
                                reply('無法獲取IP位址');
                            }
                        };

                        if (host.indexOf('/') === -1 && (host.indexOf(':') !== -1 || !x)) {
                            // 尝试解析域名
                            dns.lookup(host, {family:4}, (err, address, family) => {
                                if (err) {
                                    judge('');
                                } else {
                                    judge(address);
                                }
                            });
                        } else {
                            judge(ip);
                        }
                    } else {
                        reply('IRC現在無此用戶');
                    }
                });
            } else {
                reply('用法：@ipbe IRC暱稱');
            }
        }
    });
};
