/**
 * @name 在Telegram查询IRC的信息
 */
'use strict';

const Processor = require('./Processor.js');
const dns = require('dns');
const { random, log, formatDate, isIP, htmlEscape } = require('../misc.js');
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

const userHeader = (name) => `<b>User:${htmlEscape(name)}</b>` +
    `（<a href="https://zh.wikipedia.org/wiki/User_talk:${encodeURIComponent(name)}">對話</a> ` +
    `| <a href="https://zh.wikipedia.org/wiki/Special:Contributions/${encodeURIComponent(name)}">貢獻</a>）`;

module.exports = new Processor((handler, options = {}) => {
    handler
        .addEvent(2, 'command#names')
        .addEvent(2, 'command#whois')
        .addEvent(2, 'command#ipbe');

    return {
        '2_command#names': (from, to, param, context) => {
            if (handler.handler2.isPrivate(context)) {
                handler.handler2.reply(context, '請在與 IRC 頻道互聯的 Telegram 群組中使用本命令。');
                return;
            }

            let chan = handler.convertToGroup1(context.chat.id);

            if (chan && handler.handler1.chans[chan]) {
                let users = handler.handler1.chans[chan].users;
                let userlist = [];

                for (let user in users) {
                    if (users[user] !== '') {
                        userlist.push(`(${users[user]})${user}`);
                    } else {
                        userlist.push(user);
                    }
                }
                userlist.sort(sortuser);

                handler.handler2.reply(context, `Users on ${chan}: ${userlist.join(', ')}`);
            } else {
                handler.handler2.reply(context, '請在與 IRC 頻道互聯的 Telegram 群組中使用本命令。');
            }
        },
        '2_command#whois': (from, to, param, context) => {
            if (param) {
                handler.handler1.whois(param, (info) => {
                    let output = [`${info.nick}: Unknown nick`];

                    if (info.user) {
                        output = [
                            `${info.nick} (${info.user}@${info.host})`,
                            `Server: ${info.server} (${info.serverinfo})`
                        ];

                        if (info.realname) {
                            output.push(`Realname: ${info.realname}`);
                        }

                        //if (info.channels && info.channels.length > 0) {
                        //    output.push(`Channels: ${info.channels.join(', ')}`);
                        //}

                        if (info.account) {
                            output.push(`${info.nick} ${info.accountinfo} ${info.account}`);
                        }
                    }

                    handler.handler2.reply(context, output.join('\n'));
                });
            } else {
                handler.handler2.reply(context, '用法：/whois IRC暱称');
            }
        },
        '2_command#ipbe': (from, to, param, context) => {
            if (param) {
                handler.handler1.whois(param, function (info) {
                    let host = info.host || '';
                    if (host) {
                        // 提取IP
                        let [, x, y, z, w] = host.match(/(\d{1,3})\D+(\d{1,3})\D+(\d{1,3})\D+(\d{1,3})/) || [];
                        let ip = `${x}.${y}.${z}.${w}`;

                        const judge = (ip) => {
                            if (ip && isIP(ip)) {
                                wiki.showBlocked(ip, function (localblock, globalblock, userexists) {
                                    if (userexists) {
                                        let output = [];
                                        if (localblock) {
                                            output.push([userHeader(ip),
                                                `已被 ${htmlEscape(localblock.by)} 封禁至 `,
                                                formatDate(localblock.expiry, true),
                                                '［',
                                                htmlEscape(localblock.reason),
                                                '］'].join(''));
                                        }
                                        if (globalblock) {
                                            output.push([`<b>${globalblock.address}</b>`,
                                                `已被 ${htmlEscape(globalblock.by)} 全域封禁/鎖定至 `,
                                                formatDate(globalblock.expiry, true),
                                                '［',
                                                htmlEscape(globalblock.reason),
                                                '］'].join(''));
                                        }
                                        if (!(localblock || globalblock)) {
                                            output = [`${userHeader(ip)} 現在未被封禁`];
                                        }
                                        handler.handler2.reply(context, output.join('\n'), {
                                            parse_mode: 'html',
                                            disable_web_page_preview: true,
                                        });
                                    } else {
                                        handler.handler2.reply(context, '未知錯誤');
                                    }
                                }, ()=>{});
                            } else {
                                handler.handler2.reply(context, '無法獲取IP位址');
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
                        handler.handler2.reply(context, 'IRC現在無此用戶');
                    }
                });
            } else {
                handler.handler2.reply(context, '用法：/ipbe IRC暱稱');
            }
        },
    };
});
