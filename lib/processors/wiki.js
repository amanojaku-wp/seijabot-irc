/**
 * @name 这才是机器人的正经活
 */
'use strict';

const dns = require('dns');
const { random, log, formatDate, htmlEscape, isIP } = require('../misc.js');
const wiki = require('../wikipedia.js');

const Processor = require('./Processor.js');

/**
 * 替换括号以免触发linky-zh
 * @param  {string} command 输出文本
 * @return {string}
 */
const replaceBrackets = function (text) {
    return text.replace(/(\[+|\]+|{+|}+)/g, (s,m) => m[0]);
};

const pad = (num) => `00${num}`.substr(-2);

const userHeader = (name) => `<b>User:${htmlEscape(name)}</b>` +
    `（<a href="https://zh.wikipedia.org/wiki/User_talk:${encodeURIComponent(name)}">對話</a> ` +
    `| <a href="https://zh.wikipedia.org/wiki/Special:Contributions/${encodeURIComponent(name)}">貢獻</a>）`;
const userContrib = (str) => `<a href="https://zh.wikipedia.org/wiki/Special:Contributions/${encodeURIComponent(str)}">${htmlEscape(str)}</a>`;

// 临时解决方案
const makeSingle = (str) => (str || '').split('|')[0];

const processor = new Processor((handler, options = {}) => {
    let isTg = handler.type === 'telegram';

    let colorize = options.colorize || false;
    let commentColor = options.commentColor || 6;
    let emphColor = options.emphColor || 4;

    const addColor = (str, color) => {
        if (colorize) {
            return `\x03${pad(color)}${str}\x0399`;
        } else {
            return str;
        }
    };

    const getCommandName = (cmd) => {
        return (isTg ? '/' : '@') + cmd;
    };

    const reportError = (context, command) => (err) => {
        handler.reply(context, `執行命令時發生錯誤 (${err.info})`);
        log(`执行 ${command} 时发生错误（type=${err.type}）: ${err.info}`, true);
    };

    const funcs = {
        'command#editcount': (from, to, param, context) => {
            let name = wiki.normalizeName(makeSingle(param));
            if (name !== '') {
                wiki.editCount(name, (num) => {
                    if (num === -1) {
                        handler.reply(context, `未找到用戶 User:${name}`);
                    } else {
                        if (isTg) {
                            handler.reply(context, `${userHeader(name)}: ${num}次編輯 [<a href="https://tools.wmflabs.org/xtools-ec/?user=${encodeURIComponent(name.replace(/ /g, '_'))}&project=zh.wikipedia.org">詳情</a>]`, {
                                parse_mode: 'html',
                                disable_web_page_preview: true,
                            });
                        } else {
                            handler.reply(context, `User:${name}: ${num}次編輯 [ 詳見 https://tools.wmflabs.org/xtools-ec/?user=${name.replace(/ /g, '_')}&project=zh.wikipedia.org ]`);
                        }
                    }
                }, reportError(context, getCommandName('editcount')));
            } else {
                handler.reply(context, `用法：${getCommandName('editcount')} 用戶名`);
            }
        },

        'command#usergroup': (from, to, param, context) => {
            let name = wiki.normalizeName(makeSingle(param));
            if (name !== '') {
                wiki.userGroup(name, (groups, blocked) => {
                    if (groups.length > 0) {
                        let result;

                        if (isTg) {
                            result = `${userHeader(name)}: ${htmlEscape(groups.join(' '))}`;

                            if (blocked) {
                                result += `\n<pre>` + htmlEscape(`該用戶已被 ${blocked.by} 封禁至 ${formatDate(blocked.expiry)}［${blocked.reason}］`) + '</pre>';
                            }
                        } else {
                            result = `User:${name}: ${groups.join(' ')}`;

                            if (blocked) {
                                result += '\n' + addColor(`User:${name} 已被 ${blocked.by} 封禁至 ${formatDate(blocked.expiry)}［${replaceBrackets(blocked.reason)}］`, commentColor);
                            }
                        }

                        handler.reply(context, result, {
                            parse_mode: 'html',
                            disable_web_page_preview: true,
                        });
                    } else {
                        handler.reply(context, `未找到用戶 User:${name}`);
                    }
                }, reportError(context, getCommandName('usergroup')));
            } else {
                handler.reply(context, `用法：${getCommandName('usergroup')} 用戶名`);
            }
        },

        'command#pageview': (from, to, param, context) => {
            let name = makeSingle(param);
            wiki.pageView(name, (url) => {
                handler.reply(context, url);
            });
        },

        'command#lastedit': (from, to, param, context) => {
            let name = wiki.normalizeName(makeSingle(param));
            if (name !== '') {
                wiki.lastEdit(name, (article, time, blocked) => {
                    if (article) {
                        let result;

                        if (isTg) {
                            result = `${userHeader(name)}最近一次編輯是「<a href="https://zh.wikipedia.org/wiki/${encodeURIComponent(article)}">${htmlEscape(article)}</a>」（<i>${formatDate(time, true)}</i>）`;

                            if (blocked) {
                                result += `\n<pre>` + htmlEscape(`該用戶已被 ${blocked.by} 封禁至 ${formatDate(blocked.expiry)}［${blocked.reason}］`) + '</pre>';
                            }
                        } else {
                            result = `User:${name} 最近一次編輯是「${article}」［${formatDate(time, true)}］`;

                            if (blocked) {
                                result += '\n' + addColor(`User:${name} 已被 ${blocked.by} 封禁至${formatDate(blocked.expiry)}［${replaceBrackets(blocked.reason)}］`, commentColor);
                            }

                            result += `\n用戶貢獻: https://zh.wikipedia.org/wiki/Special:Contributions/${encodeURIComponent(name)}`;
                        }

                        handler.reply(context, result, {
                            parse_mode: 'html',
                            disable_web_page_preview: true,
                        });
                    } else {
                        handler.reply(context, `用戶不存在或者未做出編輯`);
                    }
                }, reportError(context, getCommandName('usergroup')));
            } else {
                handler.reply(context, `用法：${getCommandName('usergroup')} 用戶名或IP`);
            }
        },

        'command#oops': (from, to, param, context) => {
            if (isTg) {
                wiki.onlineAdmins('zh', (table) => {
                    let { sysop, patroller, autoreviewer, rollbacker } = table;
                    let result = '<b>最近半小時內在維基百科有活動的管理人員：</b>\n';

                    if (sysop.length > 0) {
                        result += `<b>管理員：</b>${sysop.map(userContrib).join(', ')}\n`;
                    } else {
                        result += `現在沒有管理員在維基百科活動。\n`;
                    }

                    if (patroller.length > 0) {
                        result += `\n<b>巡查員：</b>${patroller.map(userContrib).join(', ')}`;
                    }
                    if (rollbacker.length > 0) {
                        result += `\n<b>回退員：</b>${rollbacker.map(userContrib).join(', ')}`;
                    }
                    if (autoreviewer.length > 0) {
                        result += `\n<b>巡查豁免者：</b>${autoreviewer.map(userContrib).join(', ')}`;
                    }

                    handler.reply(context, result, {
                        parse_mode: 'html',
                        disable_web_page_preview: true,
                    });
                }, reportError(context, '/oops'));
            }
        },

        'command#admins': (from, to, param, context) => {
            if (!isTg) {
                wiki.onlineAdmins('zh', (table) => {
                    let { sysop, patroller, autoreviewer, rollbacker } = table;

                    if (sysop.length > 0) {
                        handler.reply(context, `半小時內有在維基活動的管理員：${sysop.join(', ')}`);
                    } else {
                        handler.reply(context, `現在沒有管理員在維基百科活動。`);
                    }
                }, reportError(context, '@admins'));
            }
        },

        'command#patrollers': (from, to, param, context) => {
            wiki.onlineAdmins('zh', (table) => {
                let { sysop, patroller, autoreviewer, rollbacker } = table;

                if (patroller.length > 0) {
                    if (isTg) {
                        handler.reply(context, `半小時內有在維基活動的巡查員：${patroller.map(userContrib).join(', ')}`, {
                            parse_mode: 'html',
                            disable_web_page_preview: true,
                        });
                    } else {
                        handler.reply(context, `半小時內有在維基活動的巡查員：${patroller.join(', ')}`);
                    }
                } else {
                    handler.reply(context, `現在沒有巡查員在維基百科活動。`);
                }
            }, reportError(context, getCommandName('patrollers')));
        },

        'command#rollbackers': (from, to, param, context) => {
            wiki.onlineAdmins('zh', (table) => {
                let { sysop, patroller, autoreviewer, rollbacker } = table;

                if (rollbacker.length > 0) {
                    if (isTg) {
                        handler.reply(context, `半小時內有在維基活動的回退員：${rollbacker.map(userContrib).join(', ')}`, {
                            parse_mode: 'html',
                            disable_web_page_preview: true,
                        });
                    } else {
                        handler.reply(context, `半小時內有在維基活動的回退員：${rollbacker.join(', ')}`);
                    }
                } else {
                    handler.reply(context, `現在沒有回退員在維基百科活動。`);
                }
            }, reportError(context, getCommandName('rollbacker')));
        },

        'command#autoreviewers': (from, to, param, context) => {
            wiki.onlineAdmins('zh', (table) => {
                let { sysop, patroller, autoreviewer, rollbacker } = table;

                if (autoreviewer.length > 0) {
                    if (isTg) {
                        handler.reply(context, `半小時內有在維基活動的巡查豁免者：${autoreviewer.map(userContrib).join(', ')}`, {
                            parse_mode: 'html',
                            disable_web_page_preview: true,
                        });
                    } else {
                        handler.reply(context, `半小時內有在維基活動的巡查豁免者：${autoreviewer.join(', ')}`);
                    }
                } else {
                    handler.reply(context, `現在沒有巡查豁免者在維基百科活動。`);
                }
            }, reportError(context, getCommandName('autoreviewer')));
        },

        'command#blocked': (from, to, param, context) => {
            let name = wiki.normalizeName(makeSingle(param));
            if (name !== '') {
                wiki.showBlocked(name, (localblock, globalblock, userexists) => {
                    if (userexists) {
                        let result = [];
                        if (localblock) {
                            if (isTg) {
                                result.push(userHeader(name), htmlEscape(`已被 ${localblock.by} 封禁至 ` +
                                    formatDate(localblock.expiry, true) + '［' +
                                    localblock.reason + '］'));
                            } else {
                                result.push(`User:${name} 已被 ${localblock.by} 封禁至 ` +
                                    formatDate(localblock.expiry, true) + '［' +
                                    replaceBrackets(localblock.reason) + '］');
                            }
                        }
                        if (globalblock) {
                            if (isTg) {
                                result.push(`<b>${htmlEscape(globalblock.address)}</b>已被 ${globalblock.by} 全域封禁至 ` +
                                    formatDate(globalblock.expiry, true) + '［' +
                                    globalblock.reason + '］');
                            } else {
                                result.push(`${globalblock.address} 已被 ${globalblock.by} 全域封禁至 ` +
                                    formatDate(globalblock.expiry, true) + '［' +
                                    replaceBrackets(globalblock.reason) + '］');
                            }
                        }
                        if (result.length > 0) {
                            handler.reply(context, result.join('\n'), {
                                parse_mode: 'html',
                                disable_web_page_preview: true,
                            });
                        } else {
                            handler.reply(context, `該用戶現在未被封禁`);
                        }
                    } else {
                        handler.reply(context, `該用戶不存在`);
                    }
                }, reportError(context, getCommandName('blocked')));
            } else {
                handler.reply(context, `用法：${getCommandName('blocked')} 用戶名或IP`);
            }
        },

        'command#lastrev': (from, to, param, context) => {
            let name = makeSingle(param);
            if (name !== '') {
                wiki.lastRevision(name, (list) => {
                    let result = `未找到頁面`;

                    for (let t in list) {
                        let r = list[t];
                        if (r.user === 'Flow talk page manager') {
                            result = `Flow頁面暫時無法查詢`;
                        } else {
                            if (isTg) {
                                result = `<b>${htmlEscape(r.title)}</b>（<a href="https://zh.wikipedia.org/w/index.php?title=${encodeURIComponent(r.title)}&action=history">歷史</a>）的最後一次編輯是 ${htmlEscape(r.user)} 於 ${formatDate(r.timestamp, true)} 進行的［<i>${htmlEscape(r.comment)}</i>］`;
                            } else {
                                result = `頁面 ${r.title} 的最後一次編輯是 ${r.user} 於 ${formatDate(r.timestamp, true)} 進行的［${replaceBrackets(r.comment)}］ ( https://zh.wikipedia.org/w/index.php?title=${r.title}&action=history )`;
                            }
                        }
                        break;
                    }

                    handler.reply(context, result, {
                        parse_mode: 'html',
                        disable_web_page_preview: true,
                    });
                }, reportError(context, getCommandName('lastrev')));
            } else {
                handler.reply(context, `用法：${getCommandName('lastrev')} 頁面名`);
            }
        },

        'command#spp': (from, to, param, context) => {
            let names = param;
            if (names) {
                wiki.userRegistration(names, (users) => {
                    if (users.length > 0) {
                        users.sort(function (a, b) {
                            let x = a.registration || '1970-01-01T00:00:00Z';
                            let y = b.registration || '1970-01-01T00:00:00Z';
                            return new Date(x) - new Date(y);
                        });

                        let result = [];
                        if (isTg) {
                            result.push('<pre>');
                        }
                        for (let u of users) {
                            if (isTg) {
                                if (u.missing) {
                                    result.push(`User:${u.name} 不存在或本地未連接`);
                                } else if (u.registration) {
                                    let tmp = `User:${u.name} ${formatDate(u.registration, true)} 註冊`;

                                    if (u.blocked) {
                                        tmp += `並被 ${htmlEscape(u.blocked.by)} 封禁至 ${formatDate(u.blocked.expiry, true)}［${htmlEscape(u.blocked.reason)}］`;
                                    }
                                    result.push(tmp);
                                } else {
                                    let tmp = `User:${u.name} 於2005年9月以前註冊，無法查詢具體日期`;

                                    if (u.blocked) {
                                        tmp += `，但已被 ${htmlEscape(u.blocked.by)} 封禁至 ${formatDate(u.blocked.expiry, true)}［${htmlEscape(u.blocked.reason)}］`;
                                    }
                                    result.push(tmp);
                                }
                            } else {
                                if (u.missing) {
                                    result.push(`User:${u.name} 不存在或本地未連接`);
                                } else if (u.registration) {
                                    let tmp = `User:${u.name} 於 ${formatDate(u.registration, true)} 註冊`;

                                    if (u.blocked) {
                                        tmp += `並被 ${u.blocked.by} 封禁至 ${formatDate(u.blocked.expiry, true)}［${replaceBrackets(u.blocked.reason)}］`;
                                    }
                                    result.push(tmp);
                                } else {
                                    let tmp = `User:${u.name} 於2005年9月以前註冊，無法查詢具體日期`;

                                    if (u.blocked) {
                                        tmp += `，但已被 ${u.blocked.by} 封禁至 ${formatDate(u.blocked.expiry, true)}［${replaceBrackets(u.blocked.reason)}］`;
                                    }
                                    result.push(tmp);
                                }
                            }
                        }
                        if (isTg) {
                            result.push('</pre>');
                        }
                        handler.reply(context, result.join('\n'), {
                            parse_mode: 'html',
                            disable_web_page_preview: true,
                        });
                    } else {
                        handler.reply(context, `未找到任何用戶`);
                    }
                }, reportError(context, getCommandName('spp')));
            } else {
                handler.reply(context, `用法：${getCommandName('spp')} 用戶名（多個名字用「|」分隔）`);
            }
        },

        'command#ipbe': (from, to, param, context) => {
            if (handler.whois) {
                if (param !== '') {
                    handler.whois(param, function (info) {
                        let host = info.host;
                        if (host) {
                            // 提取IP
                            let [, x, y, z, w] = host.match(/(\d{1,3})\D+(\d{1,3})\D+(\d{1,3})\D+(\d{1,3})/) || [];
                            let ip = `${x}.${y}.${z}.${w}`;

                            const judge = (ip) => {
                                if (ip && isIP(ip)) {
                                    wiki.showBlocked(ip, function (localblock, globalblock, userexists) {
                                        if (userexists) {
                                            if (localblock) {
                                                handler.reply(context, `User:${ip} 已被 ${localblock.by} 封禁至 ` +
                                                    formatDate(localblock.expiry, true) + '［' +
                                                    replaceBrackets(localblock.reason) + '］');
                                            }
                                            if (globalblock) {
                                                handler.reply(context, `${globalblock.address} 已被 ${globalblock.by} 全域封禁至 ` +
                                                    formatDate(globalblock.expiry, true) + '［' +
                                                    replaceBrackets(globalblock.reason) + '］');
                                            }
                                            if (!(localblock || globalblock)) {
                                                handler.reply(context, `User:${ip} 現在未被封禁`);
                                            }
                                        } else {
                                            handler.reply(context, '未知錯誤');
                                        }
                                    }, reportError(context, getCommandName('@ipbe')));
                                } else {
                                    handler.reply(context, '無法獲取IP位址');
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
                            handler.reply(context, 'IRC現在無此用戶');
                        }
                    });
                } else {
                    handler.reply(context, '用法：@ipbe IRC暱稱');
                }
            }
        }
    };

    funcs['command#admin'] = funcs['command#admins'];
    funcs['command#patroller'] = funcs['command#patrollers'];
    funcs['command#rollbacker'] = funcs['command#rollbackers'];
    funcs['command#autoreviewer'] = funcs['command#autoreviewers'];
    funcs['command#block'] = funcs['command#blocked'];

    if (options.simp) {
        funcs['command#a'] = funcs['command#admins'];
        funcs['command#b'] = funcs['command#blocked'];
        funcs['command#pt'] = funcs['command#patroller'];
        funcs['command#rb'] = funcs['command#rollbacker'];
        funcs['command#ar'] = funcs['command#autoreviewer'];
        funcs['command#le'] = funcs['command#lastedit'];
        funcs['command#ug'] = funcs['command#usergroup'];
        funcs['command#pv'] = funcs['command#pageview'];
        funcs['command#lr'] = funcs['command#lastrev'];
    }

    return funcs;
});

module.exports = {
    processor,
};
