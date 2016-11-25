/**
 * @name Ping
 */
'use strict';

module.exports = function(client) {
    client.addListener('message_tgbot', function (from, to, text) {
        var output;
        var nopublic = false, noprivate = false;

        switch (text.toLowerCase()) {
            case '!ping':
                nopublic = true;
                output = 'pong';
                break;
            case '!pong':
                nopublic = true;
                output = 'ping';
                break;
            case '!乒':
                output = '乓';
                break;
            case '!乓':
                output = '乒';
                break;
            case '!🌝':
                output = '🌚';
                break;
            case '!🌚':
                output = '🌝';
                break;
            case '!seija':
                output = 'Reimu';        // 《东方辉针城》
                break;
            case '!poi':
                output = 'poipoipoi';    // 东舰共荣
                break;
            case '!help':
                noprivate = true;
                output = from + ': 您好，有问题请直接提出来。';
                break;
            case '有人吗':
            case '有人吗?':
            case '有人吗？':
                noprivate = true;
                output = from + ': →Telegram群和IRC频道互联，而且那边藏着数百人';
                break;
            case '有人嗎':
            case '有人嗎?':
            case '有人嗎？':
                noprivate = true;
                output = from + ': →Telegram群和IRC頻道互聯，而且那邊藏着數百人';
                break;
        }

        if (to === client.nick && !noprivate) {
            client.say(from, output);
        } else if (to !== client.nick && !nopublic) {
            client.say(to, output);
        }
    });
};
