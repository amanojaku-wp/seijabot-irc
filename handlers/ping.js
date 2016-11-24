module.exports = function(client) {
    client.addListener('message_tgbot', function (from, to, text) {
        switch (text.toLowerCase()) {
            case '!乒':
                client.say(to, '乓');
                break;
            case '!乓':
                client.say(to, '乒');
                break;
            case '!🌝':
                client.say(to, '🌚');
                break;
            case '!🌚':
                client.say(to, '🌝');
                break;
            case '!seija':
                client.say(to, 'Reimu');        // 《东方辉针城》
                break;
            case '!poi':
                client.say(to, 'poipoipoi');    // 东舰共荣
                break;
            case '!help':
                client.say(to, from + ': 您好，有问题请直接提出来。');
                break;
            case '有人吗':
            case '有人吗?':
            case '有人吗？':
                client.say(to, from + ': →Telegram群和IRC频道互联，而且那边藏着数百人');
                break;
            case '有人嗎':
            case '有人嗎?':
            case '有人嗎？':
                client.say(to, from + ': →Telegram群和IRC頻道互聯，而且那邊藏着數百人');
                break;
        }
    });

    client.addListener('pm', function (from, text) {
        switch (text.toLowerCase()) {
            case '!ping':
                client.say(from, 'pong');
                break;
            case '!pong':
                client.say(from, 'ping');
                break;
            case '!乒':
                client.say(from, '乓');
                break;
            case '!乓':
                client.say(from, '乒');
                break;
            case '!🌝':
                client.say(from, '🌚');
                break;
            case '!🌚':
                client.say(from, '🌝');
                break;
            case '!seija':
                client.say(from, 'Reimu');
                break;
            case '!poi':
                client.say(to, 'poipoipoi');
                break;
        }
    });
};
