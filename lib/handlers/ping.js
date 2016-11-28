/**
 * @name Ping
 */
'use strict';

module.exports = function(client) {
    client.addListener('message_tgbot', (from, to, text) => {
        let output = '';
        let nopublic = false, noprivate = false;

        // Ping類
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
                output = from + ': →请直接提问';
                break;
            case '有人嗎':
            case '有人嗎?':
            case '有人嗎？':
                noprivate = true;
                output = from + ': →請直接提問';
                break;
        }

        if (output.length > 0) {
            if (to === client.nick && !noprivate) {
                client.say(from, output);
            } else if (to !== client.nick && !nopublic) {
                client.say(to, output);
            }
        }
    });
};
