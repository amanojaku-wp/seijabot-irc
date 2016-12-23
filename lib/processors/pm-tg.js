/**
 * @name 私聊
 */
'use strict';

const HELP = `本機器人用於查詢中文維基百科的一些信息，
詳細命令列表請<a href="https://zh.wikipedia.org/wiki/User:天邪鬼的Bot/QueryBot">點擊這裡</a>。

歡迎加入中文維基百科頻道 @wikipedia_zh 。`;

const Processor = require('./Processor.js');
module.exports = new Processor((handler, options = {}) => {
    return {
        'command#start': (from, to, param, context) => {
            if (handler.isPrivate(context)) {
                handler.reply(context, HELP, {
                    parse_mode: 'html',
                    disable_web_page_preview: true,
                });
            }
        },
    };
});
