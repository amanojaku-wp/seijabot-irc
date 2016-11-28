/**
 * @name 如果有人在频道内说话然后很快离开，那么机器人发出一个提醒
 */
'use strict';

const { isBot, random } = require('../misc.js');
const QUIT = ['[$NAME 已經離開頻道]'];
const LOST = ['[$NAME 已經掉線]'];
var awaySpan = 0;
var userlist = {};

module.exports = function (client, span=300) {
    if (span <= 0) {
        return;
    } else {
        awaySpan = span * 1000;
    }

    client.addListener('message', (from, to, message) => {
        if (isBot(from) || message.startsWith('//')) {
            return;
        }

        // 记录用户发言时间和频道
        if (!userlist[from]) {
            userlist[from] = {};
        }

        userlist[from][to.toLowerCase()] = new Date().getTime();
    });

    client.addListener('nick', function (oldnick, newnick, channels, message) {
        // 记录用户更名情况
        if (userlist[oldnick]) {
            userlist[newnick] = userlist[oldnick];
            delete userlist[oldnick];
        }
    });

    const leaveHandler = function (nick, chans=client.chans, reason='') {
        if (userlist[nick]) {
            let now = new Date().getTime();
            for (let chan in chans) {
                let chankey = chan.toLowerCase();
                if (userlist[nick][chankey] && (now - userlist[nick][chankey] <= awaySpan)) {
                    if (reason.indexOf('Connection reset') > -1 || reason.indexOf('Ping timeout') > -1) {
                        client.action(chan, random(LOST).replace('$NAME', nick));
                    } else {
                        client.action(chan, random(QUIT).replace('$NAME', nick));
                    }
                }
            }
            delete userlist[nick];
        }
    };

    client.addListener('quit', function (nick, reason, channels, message) {
        console.log(reason);
        console.log(message);
        leaveHandler(nick);
    });

    client.addListener('part', function (channel, nick, reason, message) {
        leaveHandler(nick, { [channel]: {} });
    });
};
