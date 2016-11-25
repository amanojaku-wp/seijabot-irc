/**
 * @name 这才是机器人的正经活
 *
 * 已知问题：
 * 1. WMF那边经常连接不正常，无法解析zh.wikipedia.org（可能需要把维基百科IP写死……）
 */
'use strict';

var request = require('request');
var misc = require('../misc.js');
var wiki = require('../wikipedia.js');

var CRY = ['（ＴДＴ)', 'ಥ_ಥ', '( ´╥ω╥`)', '(ＴДＴ)'];
var NOTFOUND = ['(‘；ω；´) (ノω・、)', '( ´◔ ‸◔\')', 'o(￣ヘ￣o＃).', '_(:3」∠)_', '(#ﾟДﾟ)'];

/**
 * 从命令中提取语言类别
 * @param  {string} command 命令
 * @return {string}
 */
var getSite = function (command) {
    return 'zh';
};

/**
 * 替换括号以免触发linky-zh
 * @param  {string} command 输出文本
 * @return {string}
 */
var replaceBrackets = function (text) {
    return text.replace(/\[\[/g, '[')
        .replace(/\]\]/g, ']')
        .replace(/{{/g, '{')
        .replace(/}}/g, '}');
};

module.exports = function (client) {
    /**
     * 统一格式回复
     * @param  {string} from 消息来源
     * @param  {string} to   消息去向。私聊时为null。
     * @param  {string} text 待回复文本
     */
    var output = function (from, to, text) {
        if (to) {
            client.say(to, from + ': ' + text);
        } else {
            client.say(from, text);
        }
    };

    /**
     * 检测超时情况
     */
    var locker = (function () {
        var lastCommand = '';
        var fuckId = null;

        return {
            /**
             * 标记一类命令为“占用”状态，禁止再执行该类命令。如果超时则进行记录。
             * @param  {string} command 命令内容
             * @param  {string} from    消息来源
             * @param  {string} to      消息去处。私聊为null。
             * @return {Boolean}        如果返回true说明可以继续执行命令。
             */
            lock: function (command, from, to) {
                if (lastCommand !== '') {
                    output(from, to, misc.random(NOTFOUND) + '先等一等好嗎');
                    return false;
                }

                lastCommand = command;
                fuckId = setTimeout(function () {
                    misc.log('执行 ' + lastCommand + ' 时超时', true);
                    output(from, to, '發生了錯誤' + misc.random(CRY));
                    lastCommand = '';
                    fuckId = null;
                }, 5000);

                return true;
            },
            /**
             * 取消命令的“占用”状态
             */
            unlock: function () {
                lastCommand = '';
                if (fuckId) {
                    clearTimeout(fuckId);
                    fuckId = null;
                }
            },
            /**
             * 判断命令功能是否被占用
             */
            isLocked: function () {
                return lastCommand !== '';
            }
        }
    })();

    /**
     * 提取“|”前面的内容
     * @param  {string} str 待处理字符串
     * @return {string}
     */
    var extractFirstParam = function (str) {
        if (str) {
            return str.split('|')[0].trim();
        } else {
            return '';
        }
    };

    /**
     * 处理命令
     * @param  {string} from 消息来源
     * @param  {string} to   消息目标。私聊时为null。
     * @param  {string} text 用户输入的内容
     */
    var handle = function (from, to, text) {
        var cry = function (command) {
            return function (err) {
                output(from, to, misc.random(CRY) + '出錯了');
                misc.log('执行 ' + command + ' 时发生错误（type=' + err.type + '）: ' + err.info, true);
                locker.unlock();
            };
        };

        var matches = text.match(/^@(.*?)(| (.*))$/);
        if (matches) {
            var name, i;
            var command = matches[1];
            var param = extractFirstParam(matches[3]);

            switch (command.toLowerCase()) {
                case 'count':
                case 'editcount':
                    name = wiki.normalizeName(param);
                    if (name !== '') {
                        if (locker.lock(text, from, to)) {
                            wiki.editCount(name, getSite(param), function (num) {
                                locker.unlock();
                                if (num === -1) {
                                    output(from, to, misc.random(NOTFOUND) + '並沒找到');
                                } else {
                                    output(from, to, 'User:' + name + ': ' + num +
                                        '次編輯 [ 詳見 https://tools.wmflabs.org/xtools-ec/?user=' + name.replace(/ /g, '_') +
                                        '&project=zh.wikipedia.org ]');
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
                            wiki.userGroup(name, getSite(param), function (groups, blocked) {
                                locker.unlock();
                                if (groups.length > 0) {
                                    output(from, to, 'User:' + name + ' => ' + groups.join(' '));

                                    if (blocked) {
                                        output(from, to, 'User:' + name + '已被' + blocked.by + '封禁至' +
                                            misc.formatDate(blocked.expiry) + '［' + replaceBrackets(blocked.reason) + '］');
                                    }
                                } else {
                                    output(from, to, misc.random(NOTFOUND) + '並沒找到');
                                }
                            }, cry('@group'));
                        }
                    } else {
                        output(from, to, '用法：@group 用戶名');
                    }
                    break;

                case 'pageview':
                    wiki.pageView(param, getSite(param), function (url) {
                        output(from, to, url);
                    });
                    break;

                case 'last':
                case 'lastedit':
                    name = wiki.normalizeName(param);
                    if (name !== '') {
                        if (locker.lock(text, from, to)) {
                            wiki.lastEdit(name, getSite(param), function (article, time) {
                                locker.unlock();
                                if (article) {
                                    output(from, to, 'User:' + name + ' 最後一次編輯是「' + article + '」［' +
                                        misc.formatDate(time, true) + '］');
                                } else {
                                    output(from, to, misc.random(NOTFOUND) + '用戶不存在或者沒做出編輯');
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
                        wiki.onlineAdmins(getSite(param), function (names) {
                            locker.unlock();
                            if (names.length > 0) {
                                output(from, to, '半小時內有在維基活動的管理員：' + names.join('、'));
                            } else {
                                output(from, to, misc.random(NOTFOUND) + '現在維基上面沒有管理員……');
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
                                        output(from, to, 'User:' + name + '已被' + localblock.by + '封禁至' +
                                            misc.formatDate(localblock.expiry, true) + '［' +
                                            replaceBrackets(localblock.reason) + '］');
                                    }
                                    if (globalblock) {
                                        output(from, to, globalblock.address + '已被' + globalblock.by + '全域封禁至' +
                                            misc.formatDate(globalblock.expiry, true) + '［' +
                                            replaceBrackets(globalblock.reason) + '］');
                                    }
                                    if (!(localblock || globalblock)) {
                                        output(from, to, misc.random(NOTFOUND) + '現在並沒有被封禁');
                                    }
                                } else {
                                    output(from, to, misc.random(NOTFOUND) + '用戶不存在');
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

    client.addListener('message_tgbot', function (from, to, text) {
        if (to === client.nick) {
            handle(from, null, text);
        } else {
            handle(from, to, text);
        }
    });
};
