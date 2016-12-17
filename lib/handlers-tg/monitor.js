/**
 * @name 如果有人在频道内说话然后很快离开，那么机器人发出一个提醒
 */
'use strict';

const { isBot, random } = require('../misc.js');
var awaySpan = 0;
var userlist = {};

module.exports = function (bridge, span=300) {
    if (span <= 0) {
        return;
    } else {
        awaySpan = span * 1000;
    }

    bridge.irc.addListener('message', (from, to, message) => {
        if (isBot(from) || message.startsWith('//')) {
            return;
        }

        // 记录用户发言时间和频道
        if (!userlist[from]) {
            userlist[from] = {};
        }

        userlist[from][to.toLowerCase()] = new Date().getTime();
    });

    bridge.irc.addListener('nick', function (oldnick, newnick, channels, message) {
        // 记录用户更名情况
        if (userlist[oldnick]) {
            userlist[newnick] = userlist[oldnick];
            delete userlist[oldnick];
        }
    });

    const leaveHandler = function (nick, chans=bridge.irc.chans, reason='') {
        if (userlist[nick]) {
            let now = new Date().getTime();
            for (let chan in chans) {
                let chankey = chan.toLowerCase();
                if (userlist[nick][chankey] && (now - userlist[nick][chankey] <= awaySpan)) {
                    let message;
                    if (reason && reason.length > 0) {
                        message = `[ ${nick} 已經離開頻道 (${reason}) ]`;
                    } else {
                        message = `[ ${nick} 已經離開頻道 ]`;
                    }

                    bridge.sendToTelegram(chankey, message);
                }
            }
            delete userlist[nick];
        }
    };

    bridge.irc.addListener('quit', function (nick, reason, channels, message) {
        leaveHandler(nick, bridge.irc.chans, reason);
    });

    bridge.irc.addListener('part', function (channel, nick, reason, message) {
        leaveHandler(nick, { [channel]: {} }, reason);
    });
};
