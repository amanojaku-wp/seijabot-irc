/**
 * @name 如果有人在频道内说话然后很快离开，那么机器人发出一个提醒
 */
'use strict';

const Processor = require('./Processor.js');
const { isBot, random } = require('../misc.js');
const { htmlEscape } = require('../misc.js');

var awaySpan = 0;
var userlist = {};

module.exports = new Processor((handler, options = {}) => {
    let span = options.span || 0;
    if (options.span <= 0) {
        return;
    } else {
        awaySpan = span * 1000;
    }

    handler.handler1
        .addEvent('nick')
        .addEvent('quit')
        .addEvent('part');

    handler
        .addEvent(1, 'text')
        .addEvent(1, 'irc_nick')
        .addEvent(1, 'irc_quit')
        .addEvent(1, 'irc_part');

    const leaveHandler = function (nick, chans, reason='') {
        if (userlist[nick]) {
            let now = new Date().getTime();
            for (let ch in chans) {
                let chan = ch.toLowerCase();
                if (userlist[nick][chan] && (now - userlist[nick][chan] <= awaySpan)) {
                    let message;
                    if (reason && reason.length > 0) {
                        message = `<pre>&lt; ${htmlEscape(nick)} 已離開 (${htmlEscape(reason)}) &gt;</pre>`;
                    } else {
                        message = `<pre>&lt; ${htmlEscape(nick)} 已離開 &gt;</pre>`;
                    }

                    handler.sendToGroup2(chan, message, {
                        parse_mode: 'html',
                    });
                }
                delete userlist[nick][chan];
            }
        }
    };

    return {
        '1_text': (from, to, message, context) => {
            if (isBot(from) || message.startsWith('//')) {
                return;
            }

            // 记录用户发言时间和频道
            if (!userlist[from]) {
                userlist[from] = {};
            }

            userlist[from][to.toLowerCase()] = new Date().getTime();
        },
        '1_irc_nick': (oldnick, newnick, channels, message) => {
            // 记录用户更名情况
            if (userlist[oldnick]) {
                userlist[newnick] = userlist[oldnick];

                let message;
                message = `<pre>&lt; ${htmlEscape(oldnick)} 更名為 ${htmlEscape(newnick)} &gt;</pre>`;

                for (let ch in channels) {
                    let chan = ch.toLowerCase();
                    handler.sendToGroup2(chan, message, {
                        parse_mode: 'html',
                    });
                }

                delete userlist[oldnick];
            }
        },
        '1_irc_quit': (nick, reason, channels, message) => {
            leaveHandler(nick, handler.handler1.chans, reason);
        },
        '1_irc_part': (channel, nick, reason, message) => {
            leaveHandler(nick, { [channel]: {} }, reason);
        },
    };
});
