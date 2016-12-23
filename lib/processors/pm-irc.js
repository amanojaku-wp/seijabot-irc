/**
 * @name Ping
 */
'use strict';

const HELP = `常用命令：
@admin（或@a）：檢視中文維基百科的在線管理員；
@blocked 用戶名或IP（或@b）：檢視使用者是否遭到了封禁；
@ipbe IRC暱稱：嘗試獲取IRC使用者的IP位址以便確定是否被封禁；
@usergroup 用戶名（@ug）：檢視使用者在維基百科的用戶組；
@js：計算器，乘方用 ** 表示，支援 JavaScript 語法。
詳閱 https://zh.wikipedia.org/wiki/User:天邪鬼的Bot/QueryBot`;
const ERROR = 'Hi, 我是一個機器人，請輸入 help 查看命令列表。';

const log = require('../misc.js').log;
let pmWarnList = {};

const Processor = require('./Processor.js');
module.exports = new Processor((handler, options = {}) => {
    return {
        'text': (from, to, text, context) => {
            if (handler.isPrivate(context)) {
                log('pm: ' + from + ' => ' + text);

                if (text.startsWith('!') || text.startsWith('@')) {
                    pmWarnList[from] = true;
                }

                if (['!help', '@help', 'help'].indexOf(text) > -1) {
                    handler.reply(context, HELP);
                    pmWarnList[from] = true;
                }

                if (!pmWarnList[from]) {
                    handler.reply(context, ERROR);
                    pmWarnList[from] = true;
                }
            }
        },
    };
});
