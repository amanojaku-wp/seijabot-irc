module.exports = function(client) {
    client.addListener('message', function (from, to, message) {
        switch (message.toLowerCase()) {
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
                client.say(to, 'Reimu');
                break;
            case '!help':
                client.say(to, from + ': 您好，有问题请直接提出来。');
                break;
            case '有人吗':
            case '有人嗎':
            case '有人吗?':
            case '有人嗎?':
            case '有人吗？':
            case '有人嗎？':
                client.say(to, from + ': →請看用戶列表');
                break;
        }
    });
};
