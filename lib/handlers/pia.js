/**
 * @name pia & mua
 */
'use strict';

var random = require('../misc.js').random;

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
        var matches = text.match(/^!(pia|mua)( .*|)$/i);
        if (matches) {
            var output = random(QAQ);

            var type = matches[1].toLowerCase();
            var name = matches[2].trim();

            if (name) {
                var target = name;
                name = name.toLowerCase();

                if (type === 'mua' && ENEMY.indexOf(name) === -1) {
                    // 我才不亲博丽神社的巫女呢！
                    output = random(MUA) + target;
                } else {
                    if (MYSELF.indexOf(name) > -1) {
                        target = from;
                        from = from.split('').reverse().join('');
                    }
                    output = random(PIA) + target;
                }
            }

            if (to === client.nick) {
                client.say(from, preventBotwar(output));
            } else {
                client.say(to, from + ': ' + preventBotwar(output));
            }
        }
    });
};
