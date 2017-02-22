/**
 * @name 在Telegram查询IRC的信息
 */
'use strict';

const Processor = require('./Processor.js');
const { random, log, formatDate, isIP, htmlEscape } = require('../misc.js');

module.exports = new Processor((handler, options = {}) => {
    handler
        .addEvent(2, 'command#seen');

    return {
        '2_command#seen': (from, to, param, context) => {
            if (handler.handler2.isPrivate(context)) {
                handler.handler2.reply(context, '請在與 IRC 頻道互聯的 Telegram 群組中使用本命令。');
                return;
            }

            let chan = handler.convertToGroup1(context.chat.id);

            if (chan && handler.handler1.chans[chan]) {
                handler.handler1.say(chan, `@seen ${param}`);
                handler.handler2.reply(context, `@seen ${param}`);
            } else {
                handler.handler2.reply(context, '請在與 IRC 頻道互聯的 Telegram 群組中使用本命令。');
            }
        },
    };
});
