// 如果有人在两分钟内说过话然后离开了，那么就在频道中发出一个提醒。
var SPAN = 120*1000;
var QUIT = ['$NAME 跑了……', '$NAME 说完话就走了……', '$NAME 刚说完就跑了……'];

var random = function (arr) {
    var n = arr.length;
    var i = parseInt(Math.random() * n);
    return arr[i];
};

module.exports = function (client) {
    var userlist = {};

    client.addListener('message', function (from, to, message) {
        // 记录用户发言时间和频道

        if (!userlist[from]) {
            userlist[from] = {};
        }

        userlist[from][to] = new Date().getTime();
    });

    client.addListener('nick', function (oldnick, newnick, channels, message) {
        if (userlist[oldnick]) {
            userlist[newnick] = userlist[oldnick];
            delete userlist[oldnick];
        }
    });

    var leaveHandler = function (nick, chans) {
        if (userlist[nick]) {
            var now = new Date().getTime();
            for (var chan in (chans || client.chans)) {
                if (userlist[nick][chan] && (now - userlist[nick][chan] <= SPAN)) {
                    var leavemsg = random(QUIT).replace('$NAME', nick);
                    client.say(chan, leavemsg);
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
