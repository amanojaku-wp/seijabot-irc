/**
 * @name 乱七八糟的函数
 * @fileoverview 日志输出、时间格式化等杂七杂八的函数
 */
'use strict';

// 以<>包围用户名
const TGBOT1 = ['tgBot-zhwiki', 'Peace-bot', 'Peace-bot1', 'Peace1_bot'];
// 以[]包围用户名
const TGBOT2 = ['zhmrtbot', 'zhwpqbot', 'zhwncommbot', 'zhQueryBot',
    'zhQueryBot1', 'SeijaBot', 'SeijaBot1', 'Seija_Bot', 'XiaoT_bot', 'teleboto'];
const TGBOT = [].concat(TGBOT1, TGBOT2);

/**
 * 判断是否为转发机器人
 * @param  {string}  nick 昵称
 * @return {Boolean}
 */
const isTgBot = (nick) => {
    return TGBOT.indexOf(nick) > -1;
};

/**
 * 判断是否为机器人
 * @param  {string}  nick 昵称
 * @return {Boolean}
 */
const isBot = (nick) => {
    return isTgBot(nick) || nick === 'linky-zh' || nick === 'wm-bot2';
};

/**
 * 判断是否为转发（Telegram消息）机器人的内容，如果是的话，提取消息内容和昵称。
 * @param  {string} nick 消息来源
 * @param  {string} text 原始消息内容
 * @return {object}      { nick: 真实昵称, text: 真实消息内容 }
 */
const parseTgBot = (nick, text) => {
    if (TGBOT1.indexOf(nick) > -1) {
        let [, nick2, text2] = text.match(/^<(.*?)> (.*)$/) || [];
        if (nick2) {
            return { nick: `@${nick2}`, text: text2 };
        }
    } else if (TGBOT2.indexOf(nick) > -1) {
        let [, nick2, text2] = text.match(/^\[(.*?)\] Fwd .*?:(.*)$/) ||
                             text.match(/^\[(.*?)\] Re .*?:(.*)$/) ||
                             text.match(/^\[(.*?)\] (.*)$/) ||
                             [];
        if (nick2) {
            return { nick: nick2, text: text2 };
        }
    }
    return { nick, text };
};

/**
 * 将日期字符串转化为YYYY-MM-DD HH:mm:ss的格式。“infinity”会转为“无限期”（封禁）。
 * @param  {string}  dateStr    原始字符串
 * @param  {boolean} markUTC    是否应当在后面附上“(UTC)”字样
 * @return {string}             经过格式化的字符串
 */
const formatDate = (dateStr, markUTC) => {
    if (dateStr === 'infinity') {
        return '無限期';
    } else if (dateStr.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(|.\d*)Z$/)) {
        let output = dateStr.substring(0,10) + ' ' + dateStr.substring(11,19);
        if (markUTC) {
            output = output + ' (UTC)';
        }
        return output;
    } else if (dateStr.match(/^\d{14}$/)) {
        let output = dateStr.replace(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1-$2-$3 $4:$5:$6');
        if (markUTC) {
            output = output + ' (UTC)';
        }
        return output;
    } else {
        return dateStr;
    }
};

/**
 * 输出带时间的日志
 * @param  {string}  message 日志文本
 * @param  {Boolean} isError 如果为true则输出到stderr
 */
const log = (message, isError) => {
    let output = `[${formatDate(new Date().toISOString())}] ${message}`;

    if (isError) {
        console.error(output);
    } else {
        console.log(output);
    }
};

/**
 * 从一个数组中随机挑选一个项目
 * @param  {array}  arr 数组
 * @return {object}     数组中的一个元素
 */
const random = (arr) => {
    let n = arr.length;
    let i = parseInt(Math.random() * n);
    return arr[i];
};

/**
 * 粗略地判断一个用户名是否为IP或IP段，注意，只是粗略判断
 * @param  {string}  name 用户名
 * @return {Boolean}      是否为IP或IP段
 */
const isIP = (name) => {
    // TODO 姑且认为只含0-9a-fA-F和冒号的名字就是IPv6地址吧……
    // MediaWiki只支持完整地址和“::”形式的缩略地址，不支持混写。IPv4地址段不能宽于16，IPv6地址段不能宽于19。
    return Boolean(name.match(/^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)(|\/1[6-9]|\/2\d|\/3[0-2])$/) ||
        name.match(/^[0-9a-fA-F:]*(|\/19|\/[2-9]\d|\/1[01]\d|\/12[0-8])$/));
};

/**
 * 处理字符串中的HTML符号以便让Telegram发送
 * @param  {string} str 原字符串
 * @return {string}     处理后的字符串
 */
const htmlEscape = (str) => {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
};

module.exports = {
    formatDate,
    isBot,
    isIP,
    isTgBot,
    log,
    parseTgBot,
    random,
    htmlEscape,
};
