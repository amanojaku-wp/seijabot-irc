/**
 * @name 如果有人在频道内说话然后很快离开，那么机器人发出一个提醒
 */
'use strict';

var misc = require('../misc.js');
var awaySpan = 0;
var QUIT = ['$NAME 已經离开頻道……', '$NAME 說完就走了……', '$NAME 已經走了……'];
var userlist = {};

module.exports = function (client, span) {
    if (span <= 0) {
        return;
    } else {
        awaySpan = span * 1000;
    }

    client.addListener('message', function (from, to, message) {
        // 记录用户发言时间和频道
        if (!userlist[from]) {
            userlist[from] = {};
        }

        userlist[from][to] = new Date().getTime();
    });

    client.addListener('nick', function (oldnick, newnick, channels, message) {
        // 记录用户更名情况
        if (userlist[oldnick]) {
            userlist[newnick] = userlist[oldnick];
            delete userlist[oldnick];
        }
    });

    var leaveHandler = function (nick, chans) {
        if (userlist[nick]) {
            var now = new Date().getTime();
            for (var chan in (chans || client.chans)) {
                if (userlist[nick][chan] && (now - userlist[nick][chan] <= awaySpan)) {
                    var leavemsg = misc.random(QUIT).replace('$NAME', nick);
                    client.action(chan, leavemsg);
                }
            }
            delete userlist[nick];
        }
    };

    client.addListener('quit', function (nick, reason, channels, message) {
        leaveHandler(nick);
    });

    client.addListener('part', function (channel, nick, reason, message) {
        var chans={};
        chans[channel] = true;
        leaveHandler(nick, chans);
    });
};
