/**
 * @name 这才是机器人的正经活
 *
 * 已知问题：
 * 1. WMF那边经常连接不正常，无法解析zh.wikipedia.org（可能需要把维基百科IP写死……）
 */
'use strict';

const request = require('request');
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
                output(from, to, `${random(CRY)}出錯了`);
                log(`执行 ${command} 时发生错误（type=${err.type}）: ${err.info}`, true);
                locker.unlock();
            };
        };

        let [, command, , param] = text.match(/^@(\S*)(\s*$|\s+([^\|]*?)\s*(\||$))/) || [];
        if (command) {
            let name;

            switch (command.toLowerCase()) {
                case 'count':
                case 'editcount':
                    name = wiki.normalizeName(param);
                    if (name !== '') {
                        if (locker.lock(text, from, to)) {
                            wiki.editCount(name, getSite(param), (num) => {
                                locker.unlock();
                                if (num === -1) {
                                    output(from, to, `${random(NOTFOUND)}並沒找到`);
                                } else {
                                    output(from, to, `User:${name}: ${num}次編輯 [ 詳見 https://tools.wmflabs.org/xtools-ec/?user=${name.replace(/ /g, '_')}&project=zh.wikipedia.org ]`);
                                }
                            }, cry('@count'));
                        }
                    } else {
                        output(from, to, '用法：@count 用戶名');
                    }
                    break;

                case 'group':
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
                        output(from, to, '用法：@group 用戶名');
                    }
                    break;

                case 'pageview':
                    wiki.pageView(param, getSite(param), (url) => {
                        output(from, to, url);
                    });
                    break;

                case 'last':
                case 'lastedit':
                    name = wiki.normalizeName(param);
                    if (name !== '') {
                        if (locker.lock(text, from, to)) {
                            wiki.lastEdit(name, getSite(param), (article, time) => {
                                locker.unlock();
                                if (article) {
                                    output(from, to, `User:${name} 最後一次編輯是「${article}」［${formatDate(time, true)}］`);
                                } else {
                                    output(from, to, `${random(NOTFOUND)}用戶不存在或者沒做出編輯`);
                                }
                            }, cry('@last'));
                        }
                    } else {
                        output(from, to, '用法：@last 用戶名/IP');
                    }
                    break;

                case 'admin':
                case 'admins':
                    if (locker.lock(text, from, to)) {
                        wiki.onlineAdmins(getSite(param), (names) => {
                            locker.unlock();
                            if (names.length > 0) {
                                output(from, to, `半小時內有在維基活動的管理員：${names.join('、')}`);
                            } else {
                                output(from, to, `${random(NOTFOUND)}現在維基上面沒有管理員……`);
                            }
                        }, cry('@admin'));
                    }
                    break;

                case 'block':
                case 'blocked':
                case 'block?':
                    name = wiki.normalizeName(param);
                    if (name !== '') {
                        if (locker.lock(text, from, to)) {
                            wiki.showBlocked(name, getSite(param), function (localblock, globalblock, userexists) {
                                locker.unlock();
                                if (userexists) {
                                    if (localblock) {
                                        output(from, to, `User:${name}已被${localblock.by}封禁至` +
                                            formatDate(localblock.expiry, true) + '［' +
                                            replaceBrackets(localblock.reason) + '］');
                                    }
                                    if (globalblock) {
                                        output(from, to, `${globalblock.address}已被${globalblock.by}全域封禁至` +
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
