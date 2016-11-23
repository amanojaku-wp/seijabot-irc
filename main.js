var irc = require('irc');
var CONFIG = require('./config.js');

var print = function(message, isError) {
    var date = new Date();
    var str = date.getYear() + '-';
    var month = date.getMonth() + 1;
    var day = date.getDate();
    var min = date.getMinutes();
    var sec = date.getSeconds();

    if (month >= 1 && month <= 9) {
        str = str + '0';
    }
    str = str + month + '-';

    if (day >= 0 && day <= 9) {
        str = str + '0';
    }
    str = str + day + ' ' + date.getHours() + ':';
    if (min >= 0 && min <= 9) {
        str = str + '0';
    }
    str = str + min + ':';
    if (sec >= 0 && sec <= 9) {
        str = str + '0';
    }
    str = str + sec;

    message = '[' + str + '] ' + message;
    if (isError) {
        console.error(message);
    } else {
        console.log(message);
    }
};

print('Logging...');
var client = new irc.Client(CONFIG.SERVER, CONFIG.NICK, CONFIG.OPTIONS);

/**
 *  事件处理程序
 */
// ping
require('./handlers/ping.js')(client);
// 监视两分钟内说过话然后跑掉的人
require('./handlers/monitor.js')(client);
// Eval
require('./handlers/eval.js')(client);
// pia
require('./handlers/pia.js')(client);

// 提醒私聊者
var pmWarnList = {};
client.addListener('pm', function (from, message) {
    print('PM: ' + from + ' => ME: ' + message);
    if (!pmWarnList[from]) {
        client.say(from, 'Hi, but I\'m a bot! Type "help" for commands.');
        pmWarnList[from] = true;
    }

    if (message === '!help' || message === 'help') {
        client.say(from, 'Available commands on channel: !乒, !pia, !mua, !eval');
        client.say(from, 'Orz');
    }
});

client.addListener('registered', function (message) {
    print('Registered.');
});

client.addListener('join', function (channel, nick, message) {
    if (nick === client.nick) {
        print('Join channel: ' + channel + ' as ' + nick);
    }
});

client.addListener('error', function (message) {
    print('ERROR: ' + message.command, true);
});
