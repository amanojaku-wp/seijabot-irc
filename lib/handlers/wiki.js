/**
 * @name 这才是机器人的正经活
 *
 * 已知问题：
 * 1. WMF那边经常连接不正常，无法解析zh.wikipedia.org（可能需要把维基百科IP写死……）
 */
'use strict';

const dns = require('dns');
const { random, log, formatDate, isIP } = require('../misc.js');
const wiki = require('../wikipedia.js');

const CRY = ['（ＴДＴ)', 'ಥ_ಥ', '( ´╥ω╥`)', '(ＴДＴ)'];
const NOTFOUND = ['(‘；ω；´) (ノω・、)', '( ´◔ ‸◔\')', 'o(￣ヘ￣o＃).', '_(:3」∠)_', '(#ﾟДﾟ)'];

/**
 * 从命令中提取语言类别
 * @param  {string} command 命令
 * @return {string}
 */
const getSite = function (command) {
    return 'zh';
};

/**
 * 替换括号以免触发linky-zh
 * @param  {string} command 输出文本
 * @return {string}
 */
const replaceBrackets = function (text) {
    return text.replace(/(\[+|\]+|{+|}+)/g, (s,m) => m[0]);
};

module.exports = function (client) {
    /**
     * 统一格式回复
     * @param  {string} from 消息来源
     * @param  {string} to   消息去向。私聊时为null。
     * @param  {string} text 待回复文本
     */
    const output = function (from, to, text) {
        if (to) {
            client.say(to, `${from}: ${text}`);
        } else {
            client.say(from, text);
        }
    };

    /**
     * 检测超时，并且防止一次提交太多查询命令
     */
    const locker = (function () {
        let lastCommand = '';
        let fuckId = null;

        return {
            /**
             * 标记一类命令为“占用”状态，禁止再执行该类命令。如果超时则进行记录。
             * @param  {string} command 命令内容
             * @param  {string} from    消息来源
             * @param  {string} to      消息去处。私聊为null。
             * @return {Boolean}        如果返回true说明可以继续执行命令。
             */
            lock(command, from, to) {
                // TODO 检测多个命令超时

//                if (lastCommand !== '') {
//                    output(from, to, `${random(NOTFOUND)}先等一等好嗎`);
//                    return false;
//                }

                lastCommand = command;
                fuckId = setTimeout(() => {
                    log(`执行 ${lastCommand} 时超时`, true);
                    output(from, to, `發生了錯誤${random(CRY)}`);
                    lastCommand = '';
                    fuckId = null;
                }, 5000);

                return true;
            },
            /**
             * 取消命令的“占用”状态
             */
            unlock() {
                lastCommand = '';
                if (fuckId) {
                    clearTimeout(fuckId);
                    fuckId = null;
                }
            },
            /**
             * 判断命令功能是否被占用
             */
            isLocked() {
                return lastCommand !== '';
            }
        };
    })();

    /**
     * 处理命令
     * @param  {string} from 消息来源
     * @param  {string} to   消息目标。私聊时为null。
     * @param  {string} text 用户输入的内容
     */
    const handle = (from, to, text) => {
        const cry = (command) => {
            return (err) => {
                output(from, to, `執行命令時發生錯誤${random(CRY)}`);
                log(`执行 ${command} 时发生错误（type=${err.type}）: ${err.info}`, true);
                locker.unlock();
            };
        };

        // let [, command, , param] = text.match(/^@(\S*)(\s*$|\s+([^\|]*?)\s*(\||$))/) || [];
        let [, command, , param] = text.match(/^@(\S*)(\s+(.*?)\s*|\s*)$/) || [];

        if (command) {
            let name;
            if (!param) {
                param = '';
            }

            switch (command.toLowerCase()) {
                case 'a':
                case 'admin':
                case 'admins':
                    if (locker.lock(text, from, to)) {
                        wiki.onlineAdmins(getSite(param), (table) => {
                            locker.unlock();
                            let { sysop, patroller, autoreviewer, rollbacker } = table;

                            if (sysop.length > 0) {
                                output(from, to, `半小時內有在維基活動的管理員：${sysop.join('、')}`);
                            } else {
                                output(from, to, `${random(NOTFOUND)}現在維基上面沒有管理員……`);
                            }
                        }, cry('@admin'));
                    }
                    break;

                case 'pt':
                case 'patroller':
                    if (locker.lock(text, from, to)) {
                        wiki.onlineAdmins(getSite(param), (table) => {
                            locker.unlock();
                            let { sysop, patroller, autoreviewer, rollbacker } = table;

                            if (patroller.length > 0) {
                                output(from, to, `半小時內有在維基活動的巡查員：${patroller.join('、')}`);
                            } else {
                                output(from, to, `${random(NOTFOUND)}現在維基上面沒有巡查員……`);
                            }
                        }, cry('@patroller'));
                    }
                    break;

                case 'rb':
                case 'rollbacker':
                    if (locker.lock(text, from, to)) {
                        wiki.onlineAdmins(getSite(param), (table) => {
                            locker.unlock();
                            let { sysop, patroller, autoreviewer, rollbacker } = table;

                            if (rollbacker.length > 0) {
                                output(from, to, `半小時內有在維基活動的回退員：${rollbacker.join('、')}`);
                            } else {
                                output(from, to, `${random(NOTFOUND)}現在維基上面沒有回退員……`);
                            }
                        }, cry('@rollbacker'));
                    }
                    break;

                case 'ar':
                case 'autoreviewer':
                    if (locker.lock(text, from, to)) {
                        wiki.onlineAdmins(getSite(param), (table) => {
                            locker.unlock();
                            let { sysop, patroller, autoreviewer, rollbacker } = table;

                            if (autoreviewer.length > 0) {
                                output(from, to, `半小時內有在維基活動的巡查豁免者（不含巡查員）：${autoreviewer.join('、')}`);
                            } else {
                                output(from, to, `${random(NOTFOUND)}現在維基上面沒有巡查豁免者（不含巡查員）……`);
                            }
                        }, cry('@autoreviewer'));
                    }
                    break;

                case 'b':
                case 'block':
                case 'blocked':
                    name = wiki.normalizeName(param);
                    if (name !== '') {
                        if (locker.lock(text, from, to)) {
                            wiki.showBlocked(name, getSite(param), function (localblock, globalblock, userexists) {
                                locker.unlock();
                                if (userexists) {
                                    if (localblock) {
                                        output(from, to, `User:${name} 已被${localblock.by}封禁至` +
                                            formatDate(localblock.expiry, true) + '［' +
                                            replaceBrackets(localblock.reason) + '］');
                                    }
                                    if (globalblock) {
                                        output(from, to, `${globalblock.address} 已被${globalblock.by}全域封禁至` +
                                            formatDate(globalblock.expiry, true) + '［' +
                                            replaceBrackets(globalblock.reason) + '］');
                                    }
                                    if (!(localblock || globalblock)) {
                                        output(from, to, `${random(NOTFOUND)}現在並沒有被封禁`);
                                    }
                                } else {
                                    output(from, to, `${random(NOTFOUND)}用戶不存在`);
                                }
                            }, cry('@blocked'));
                        }
                    } else {
                        output(from, to, '用法：@blocked 用戶名/IP');
                    }
                    break;

                case 'le':
                case 'lastedit':
                    name = wiki.normalizeName(param);
                    if (name !== '') {
                        if (locker.lock(text, from, to)) {
                            wiki.lastEdit(name, getSite(param), (article, time) => {
                                locker.unlock();
                                if (article) {
                                    output(from, to, `User:${name} 最後一次編輯是「${article}」［${formatDate(time, true)}］`);
                                    output(from, to, `用戶貢獻： https://zh.wikipedia.org/wiki/Special:Contributions/${encodeURIComponent(name)}`);
                                } else {
                                    output(from, to, `${random(NOTFOUND)}用戶不存在或者沒做出編輯`);
                                }
                            }, cry('@last'));
                        }
                    } else {
                        output(from, to, '用法：@last 用戶名/IP');
                    }
                    break;

                case 'ug':
                case 'usergroup':
                    name = wiki.normalizeName(param);
                    if (name !== '') {
                        if (locker.lock(text, from, to)) {
                            wiki.userGroup(name, getSite(param), (groups, blocked) => {
                                locker.unlock();
                                if (groups.length > 0) {
                                    output(from, to, `User:${name} => ${groups.join(' ')}`);

                                    if (blocked) {
                                        output(from, to, `User:${name}已被${blocked.by}封禁至` +
                                            formatDate(blocked.expiry) + '［' + replaceBrackets(blocked.reason) + '］');
                                    }
                                } else {
                                    output(from, to, `${random(NOTFOUND)}並沒找到`);
                                }
                            }, cry('@group'));
                        }
                    } else {
                        output(from, to, '用法：@usergroup 用戶名');
                    }
                    break;

                case 'editcount':
                    name = wiki.normalizeName(param);
                    if (name !== '') {
                        if (locker.lock(text, from, to)) {
                            wiki.editCount(name, getSite(param), (num) => {
                                locker.unlock();
                                if (num === -1) {
                                    output(from, to, `${random(NOTFOUND)}並沒找到`);
                                } else {
                                    output(from, to, `User:${name}: ${num}次編輯 [ 詳見 https://tools.wmflabs.org/xtools-ec/?user=${encodeURIComponent(name.replace(/ /g, '_'))}&project=zh.wikipedia.org ]`);
                                }
                            }, cry('@count'));
                        }
                    } else {
                        output(from, to, '用法：@editcount 用戶名');
                    }
                    break;

                case 'pv':
                case 'pageview':
                    wiki.pageView(param, getSite(param), (url) => {
                        output(from, to, url);
                    });
                    break;

                case 'lr':
                case 'lastrev':
                    name = param;
                    if (name !== '') {
                        if (locker.lock(text, from, to)) {
                            wiki.lastRevision(name, getSite(param), (list) => {
                                locker.unlock();

                                let result = `${random(NOTFOUND)}未找到頁面`;
                                let title;

                                for (let t in list) {
                                    let r = list[t];
                                    if (r.user === 'Flow talk page manager') {
                                        result = `${random(NOTFOUND)}Flow頁面暫時無法查詢`;
                                    } else {
                                        result = `頁面 ${r.title} 的最後一次編輯是 ${r.user} 於 ${formatDate(r.timestamp, true)} 進行的［${r.comment}］`;
                                        title = r.title;
                                    }
                                    break;
                                }

                                output(from, to, result);
                                if (title) {
                                    output(from, to, `頁面歷史： https://zh.wikipedia.org/w/index.php?title=${encodeURIComponent(title)}&action=history`);
                                }
                            }, cry('@lastrev'));
                        }
                    } else {
                        output(from, to, '用法：@lastrev 頁面');
                    }
                    break;

                case 'spp':
                    if (param !== '') {
                        if (locker.lock(text, from, to)) {
                            wiki.userRegistration(param, getSite(param), (users) => {
                                locker.unlock();
                                if (users.length > 0) {
                                    users.sort(function (a, b) {
                                        let x = a.registration || '1970-01-01T00:00:00Z';
                                        let y = b.registration || '1970-01-01T00:00:00Z';
                                        return new Date(x) - new Date(y);
                                    });

                                    for (let u of users) {
                                        if (u.missing) {
                                            output(from, to, `User:${u.name} 不存在`);
                                        } else if (u.registration) {
                                            let tmp = `User:${u.name} 於 ${formatDate(u.registration)} 註冊`;

                                            if (u.blocked) {
                                                tmp += `並被${u.blocked.by}封禁至${formatDate(u.blocked.expiry)}［` +
                                                    replaceBrackets(u.blocked.reason) + '］';
                                            }
                                            output(from, to, tmp);
                                        } else {
                                            let tmp = `User:${u.name} 於2005年9月以前註冊，無法查詢具體日期`;

                                            if (u.blocked) {
                                                tmp += `，但已被${u.blocked.by}封禁至${formatDate(u.blocked.expiry)}［` +
                                                    replaceBrackets(u.blocked.reason) + '］';
                                            }
                                            output(from, to, tmp);
                                        }
                                    }
                                } else {
                                    output(from, to, `${random(NOTFOUND)}並沒找到`);
                                }
                            }, cry('@spp'));
                        }
                    } else {
                        output(from, to, '用法：@spp 用戶名');
                    }
                    break;

                case 'ipbe':
                    if (param !== '') {
                        client.whois(param, function (info) {
                            let host = info.host;
                            if (host) {
                                // 提取IP
                                let [, x, y, z, w] = host.match(/(\d{1,3})\D+(\d{1,3})\D+(\d{1,3})\D+(\d{1,3})/) || [];
                                let ip = `${x}.${y}.${z}.${w}`;

                                const judge = (ip) => {
                                    if (ip && isIP(ip)) {
                                        wiki.showBlocked(ip, getSite(param), function (localblock, globalblock, userexists) {
                                            if (userexists) {
                                                if (localblock) {
                                                    output(from, to, `User:${ip} 已被${localblock.by}封禁至` +
                                                        formatDate(localblock.expiry, true) + '［' +
                                                        replaceBrackets(localblock.reason) + '］');
                                                }
                                                if (globalblock) {
                                                    output(from, to, `${globalblock.address} 已被${globalblock.by}全域封禁至` +
                                                        formatDate(globalblock.expiry, true));
                                                }
                                                if (!(localblock || globalblock)) {
                                                    output(from, to, `User:${ip} 現在並沒有被封禁`);
                                                }
                                            } else {
                                                output(from, to, '未知錯誤');
                                            }
                                        }, cry('@ipbe'));
                                    } else {
                                        output(from, to, '無法獲取IP位址');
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
                                output(from, to, 'IRC現在無此用戶');
                            }
                        });
                    } else {
                        output(from, to, '用法：@ipbe IRC暱稱');
                    }
                    break;

                default:
                    break;
            }
        }
    };

    client.addListener('message_tgbot', (from, to, text) => {
        if (to === client.nick) {
            handle(from, null, text);
        } else {
            handle(from, to, text);
        }
    });
};
