/**
 * SeijaBot version 0.1.0
 *
 * just for eggache
 *
 * License: GPLv3
 */

var irc = require('irc');
var CONFIG = require('./config.js');

// 输出带日期时间的日志
var print = function(message, isError) {
    var date = new Date();
    var str = date.getFullYear() + '-';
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

if (CONFIG.parseTgBot) {
    client.addListener('message', function (from, to, text, message) {
        var info = CONFIG.parseTgBot(from, text);
        client.emit('message_tgbot', info.nick, to, info.text, message);
    });
}

/**
 *  事件处理程序
 */
// ping
require('./handlers/ping.js')(client);
// 监视五分钟内说过话然后跑掉的人
require('./handlers/monitor.js')(client);
// Eval
// 禁止低版本node使用该功能否则会死得很难看
if (parseInt(process.version.substring(1,2)) >= 7) {
    require('./handlers/eval.js')(client);
}
// pia
require('./handlers/pia.js')(client);
// 维基百科事务
require('./handlers/wiki.js')(client);

// 提醒私聊者
var pmWarnList = {};
client.addListener('pm', function (from, text) {
    print('PM: ' + from + ' => ME: ' + text);
    if (!pmWarnList[from]) {
        client.say(from, 'Hi, but I\'m a bot! 輸入「help」查看命令列表。');
        pmWarnList[from] = true;
    }

    if (text === '!help' || text === 'help') {
        client.say(from, '在頻道中使用或私聊: !乒, !pia, !mua, !eval, @editcount或@count（編輯次數）, @usergroup或@group（用戶組）, @pageview（頁面瀏覽量）, @lastedit或@last（用戶編輯）, @admin（在維基上有活動的管理員）, @blocked（用戶或IP是否被封禁）');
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
