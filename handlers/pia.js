var PIA = ['(╯‵△′)╯ ┻━┻ ', ' (╯°Д°)╯︵ ~~~~~┻━┻ ', '(ノ=Д=)ノ~~~┻━┻ ',
    '（/0口0）/┸-~~~~┸ ', '（/>///<）/~~~~~~~~`╧═╧ )',
    '(ノ—_—)ノ~~~~┴————┴ ', '（/0口0）/┸-~~~~┸ '];
var MUA = ['(=￣ω￣=) ', 'o(*￣3￣)o ', '(ლ╹3╹)ლ ', '(*´∀`)~♥`) '];
// 没给名字
var QAQ = ['QAQ', '╮(－_－)╭', '= =b', '(ﾟДﾟ≡ﾟДﾟ)?'];

// 拒绝pia这些名字
var MYSELF = ['seija', '@seija_w', 'kijin', 'kijinseija', 'kijin seija', 'seijakijin', 'seija kijin',
    'seijabot', '鬼人正邪', '天邪鬼', 'seija-bot', '逆襲的天邪鬼', '逆袭的天邪鬼',
    'user:逆襲的天邪鬼', 'user:逆袭的天邪鬼'];

// 拒绝mua这些名字：博丽神社的巫女、普通的魔法使、红魔馆的女仆……还有维基百科和老大哥
var ENEMY = ['reimu', 'hakurei', 'hakurei reimu', 'reimu hakurei', '博丽灵梦', '博麗靈夢', '博麗霊夢',
    'marisa', 'kirisame', 'kirisame marisa', 'marisa kirisame', '雾雨魔理沙', '霧雨魔理沙',
    'sakuya', 'izayoi', 'izayoi sakuya', 'sakuya izayoi', '十六夜咲夜',
    'wikipetan', 'wikipe-tan', '维基娘', '維基娘', 'ウィキペたん',
    'jimbo', 'wales', 'jimmy wales', 'jimbo wales', '吉米·威尔士', '吉米·威爾斯', '占美·威爾斯', 'user:jimbo wales'
];

var random = function (arr) {
    var n = arr.length;
    var i = parseInt(Math.random() * n);
    return arr[i];
};

var preventBotwar = function (str) {
    // 防止触发wm-bot2和linky-zh
    return str.replace(/wm-bot2/ig, '2tob-mw')
        .replace(/\[/g, '(')
        .replace(/\]/g, ')')
        .replace(/{/g, '(')
        .replace(/}/g, ')');
};

module.exports = function (client) {
    client.addListener('message_tgbot', function (from, to, text) {
        if (text.indexOf('!pia') === 0 || text.indexOf('!mua') === 0) {
            var matches = text.match(/!(pia|mua) (.*)/i);
            var type, name, output;
            var target;
            var i;
            if (matches) {
                type = matches[1].toLowerCase();
                name = matches[2].trim();
                target = name;
                name = name.toLowerCase();
                if (type === 'pia') {
                    for (i=0; i<MYSELF.length; i++) {
                        if (name === MYSELF[i]) {
                            target = from;
                            from = from.split('').reverse().join('');
                            break;
                        }
                    }
                    output = random(PIA) + target;
                } else {
                    output = random(MUA) + target;

                    // 我才不亲博丽神社的巫女呢！
                    for (i=0; i<ENEMY.length; i++) {
                        if (name === ENEMY[i]) {
                            output = random(PIA) + target;
                            break;
                        }
                    }
                }
            } else {
                output = random(QAQ);
            }

            client.say(to, from + ': ' + preventBotwar(output));
        }
    });
};
