/**
 * @name 这才是机器人的正经活
 */
'use strict';

const dns = require('dns');
const { random, log, formatDate } = require('../misc.js');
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

module.exports = function (app) {
    /**
     * 检测超时，并且防止一次提交太多查询命令
     */
    /*
    const locker = (function () {
        let lastCommand = '';
        let fuckId = null;

        return {
            **
             * 标记一类命令为“占用”状态，禁止再执行该类命令。如果超时则进行记录。
             * @param  {string} command 命令内容
             * @param  {string} from    消息来源
             * @param  {string} to      消息去处。私聊为null。
             * @return {Boolean}        如果返回true说明可以继续执行命令。
             *
            lock(command, from, to) {
                if (lastCommand !== '') {
                    output(from, to, `${random(NOTFOUND)}先等一等好嗎`);
                    return false;
                }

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
             *
            unlock() {
                lastCommand = '';
                if (fuckId) {
                    clearTimeout(fuckId);
                    fuckId = null;
                }
            },
            /**
             * 判断命令功能是否被占用
             *
            isLocked() {
                return lastCommand !== '';
            }
        };
    })();
    */

    const getParam = (ctx, split = true) => {
        try {
            let text = ctx.message.text;
            let [, , param] = text.match(/^\/\S*(\s+(.*?)\s*|\s*)$/) || [];

            // 防止被人加入「|」
            if (param) {
                if (split) {
                    return param.split('|')[0];
                } else {
                    return param;
                }
            } else {
                return '';
            }
        } catch (e) {
            return '';
        }
    };

    const cry = (ctx, command) => {
        return (err) => {
            ctx.reply(`執行命令時發生錯誤${random(CRY)}`, {
                reply_to_message_id: ctx.message.message_id,
            });
            log(`执行 ${command} 时发生错误（type=${err.type}）: ${err.info}`, true);
            //locker.unlock();
        };
    };

    const output = (ctx, text) => {
        ctx.reply(text, {
            reply_to_message_id: ctx.message.message_id,
        });
    };

    app.command('editcount', (ctx) => {
        let name = wiki.normalizeName(getParam(ctx));
        if (name !== '') {
            //if (locker.lock(text, from, to)) {
                wiki.editCount(name, 'zh', (num) => {
                    //locker.unlock();
                    if (num === -1) {
                        output(ctx, `${random(NOTFOUND)}並沒找到`);
                    } else {
                        output(ctx, `User:${name}: ${num}次編輯 [ 詳見 https://tools.wmflabs.org/xtools-ec/?user=${name.replace(/ /g, '_')}&project=zh.wikipedia.org ]`);
                    }
                }, cry(ctx, 'editcount'));
            //}
        } else {
            output(ctx, '用法：/editcount 用戶名');
        }
    });

    app.command('usergroup', (ctx) => {
        let name = wiki.normalizeName(getParam(ctx));
        if (name !== '') {
            //if (locker.lock(text, from, to)) {
                wiki.userGroup(name, 'zh', (groups, blocked) => {
                    //locker.unlock();
                    if (groups.length > 0) {
                        let result = `User:${name} => ${groups.join(' ')}`;

                        if (blocked) {
                            result += '\n' + `User:${name}已被${blocked.by}封禁至` +
                                formatDate(blocked.expiry) + '［' + blocked.reason + '］';
                        }
                        output(ctx, result);
                    } else {
                        output(ctx, `${random(NOTFOUND)}並沒找到`);
                    }
                }, cry(ctx, 'usergroup'));
            //}
        } else {
            output(ctx, '用法：/usergroup 用戶名');
        }
    });

    app.command('pageview', (ctx) => {
        let name = getParam(ctx);
        wiki.pageView(name, 'zh', (url) => {
            output(ctx, url);
        });
    });

    app.command('lastedit', (ctx) => {
        let name = wiki.normalizeName(getParam(ctx));
        if (name !== '') {
            //if (locker.lock(text, from, to)) {
                wiki.lastEdit(name, 'zh', (article, time, blocked) => {
                    //locker.unlock();
                    if (article) {
                        let result = `User:${name} 最後一次編輯是「${article}」［${formatDate(time, true)}］`;
                        if (blocked) {
                            result += '\n' + `User:${name}已被${blocked.by}封禁至` +
                                formatDate(blocked.expiry) + '［' + blocked.reason + '］';
                        }
                        result += `\n用戶貢獻: https://zh.wikipedia.org/wiki/Special:Contributions/${encodeURIComponent(name)}`;
                        output(ctx, result);
                    } else {
                        output(ctx, `${random(NOTFOUND)}用戶不存在或者沒做出編輯`);
                    }
                }, cry(ctx, 'lastedit'));
            //}
        } else {
            output(ctx, '用法：/lastedit 用戶名或IP');
        }
    });

    app.command('oops', (ctx) => {
        //if (locker.lock(text, from, to)) {
            wiki.onlineAdmins('zh', (table) => {
                //locker.unlock();
                let { sysop, patroller, autoreviewer, rollbacker } = table;
                let result = '';

                if (sysop.length > 0) {
                    result = `半小時內有在維基活動的管理員：${sysop.join('、')}\n`;
                } else {
                    result = `${random(NOTFOUND)}現在維基上面沒有管理員……\n`;
                }

                if (patroller.length > 0) {
                    result += `\n巡查員：${patroller.join('、')}`;
                }
                if (autoreviewer.length > 0) {
                    result += `\n巡查豁免者：${autoreviewer.join('、')}`;
                }
                if (rollbacker.length > 0) {
                    result += `\n回退員：${rollbacker.join('、')}`;
                }

                output(ctx, result);
            }, cry(ctx, '/admin'));
        //}
    });


    app.command('blocked', (ctx) => {
        let name = wiki.normalizeName(getParam(ctx));
        if (name !== '') {
            //if (locker.lock(text, from, to)) {
                wiki.showBlocked(name, 'zh', (localblock, globalblock, userexists) => {
                    //locker.unlock();
                    if (userexists) {
                        let result = [];
                        if (localblock) {
                            result.push(`User:${name} 已被${localblock.by}封禁至` +
                                formatDate(localblock.expiry, true) + '［' +
                                localblock.reason + '］');
                        }
                        if (globalblock) {
                            result.push(`${globalblock.address} 已被${globalblock.by}全域封禁至` +
                                formatDate(globalblock.expiry, true) + '［' +
                                globalblock.reason + '］');
                        }
                        if (result.length > 0) {
                            output(ctx, result.join('\n'));
                        } else {
                            output(ctx, `${random(NOTFOUND)}現在並沒有被封禁`);
                        }
                    } else {
                        output(ctx, `${random(NOTFOUND)}用戶不存在`);
                    }
                }, cry(ctx, '/blocked'));
            //}
        } else {
            output(ctx, '用法：/blocked 用戶名或IP');
        }
    });

    app.command('lastrev', (ctx) => {
        let name = getParam(ctx);
        if (name !== '') {
            //if (locker.lock(text, from, to)) {
                wiki.lastRevision(name, 'zh', (list) => {
                    //locker.unlock();
                    let result = `${random(NOTFOUND)}未找到頁面`;

                    for (let t in list) {
                        let r = list[t];
                        if (r.user === 'Flow talk page manager') {
                            result = `${random(NOTFOUND)}Flow頁面暫時無法查詢`;
                        } else {
                            result = `頁面 ${r.title} 的最後一次編輯是 ${r.user} 於 ${formatDate(r.timestamp, true)} 進行的［${r.comment}］ ( https://zh.wikipedia.org/w/index.php?title=${r.title}&action=history )`;
                        }
                        break;
                    }

                    output(ctx, result);
                }, cry(ctx, 'lastrev'));
            //}
        } else {
            output(ctx, '用法：/lastrev 用戶名或IP');
        }
    });

    app.command('spp', (ctx) => {
        let param = getParam(ctx, false);
        if (param) {
            //if (locker.lock(text, from, to)) {
                wiki.userRegistration(param, getSite(param), (users) => {
                    //locker.unlock();
                    if (users.length > 0) {
                        users.sort(function (a, b) {
                            let x = a.registration || '1970-01-01T00:00:00Z';
                            let y = b.registration || '1970-01-01T00:00:00Z';
                            return new Date(x) - new Date(y);
                        });

                        let result = [];
                        for (let u of users) {
                            if (u.missing) {
                                result.push(`User:${u.name} 不存在`);

                            } else if (u.registration) {
                                let tmp = `User:${u.name} 於 ${formatDate(u.registration)} 註冊`;

                                if (u.blocked) {
                                    tmp += `並被${u.blocked.by}封禁至${formatDate(u.blocked.expiry)}［${u.blocked.reason}］`;
                                }
                                result.push(tmp);
                            } else {
                                let tmp = `User:${u.name} 於2005年9月以前註冊，無法查詢具體日期`;

                                if (u.blocked) {
                                    tmp += `，但已被${u.blocked.by}封禁至${formatDate(u.blocked.expiry)}［${u.blocked.reason}］`;
                                }
                                result.push(tmp);
                            }
                        }
                        output(ctx, result.join('\n'));
                    } else {
                        output(ctx, `${random(NOTFOUND)}並沒找到`);
                    }
                }, cry('/spp'));
            //}
        } else {
            output(ctx, '用法：/spp 用戶名（多個名字用「|」分隔）');
        }
    });
};
