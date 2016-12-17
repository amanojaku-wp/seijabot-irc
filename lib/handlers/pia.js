/**
 * @name pia & mua
 */
'use strict';

const { random } = require('../misc.js');

const PIA = ['(╯‵△′)╯ ┻━┻ ', ' (╯°Д°)╯︵ ~~~~~┻━┻ ', '(ノ=Д=)ノ~~~┻━┻ ',
    '（/0口0）/┸-~~~~┸ ', '（/>///<）/~~~~~~~~`╧═╧ )',
    '(ノ—_—)ノ~~~~┴————┴ ', '（/0口0）/┸-~~~~┸ '];
const MUA = ['(=￣ω￣=) ', 'o(*￣3￣)o ', '(ლ╹3╹)ლ ', '(*´∀`)~♥`) '];
// 没给名字
const QAQ = ['QAQ', '╮(－_－)╭', '= =b', '(ﾟДﾟ≡ﾟДﾟ)?'];

// 拒绝pia这些名字
const MYSELF = ['seija', 'zhwpqbot', 'zhquerybot', '@zhwpqbot', '@seija_w', 'kijin', 'kijinseija', 'kijin seija', 'seijakijin', 'seija kijin',
    'seijabot', '鬼人正邪', '天邪鬼', 'seija-bot', '逆襲的天邪鬼', '逆袭的天邪鬼',
    'user:逆襲的天邪鬼', 'user:逆袭的天邪鬼'];

// 拒绝mua这些名字：博丽神社的巫女、普通的魔法使、红魔馆的女仆……还有维基百科和老大哥
const ENEMY = ['reimu', 'hakurei', 'hakurei reimu', 'reimu hakurei', '博丽灵梦', '博麗靈夢', '博麗霊夢',
    'marisa', 'kirisame', 'kirisame marisa', 'marisa kirisame', '雾雨魔理沙', '霧雨魔理沙',
    'sakuya', 'izayoi', 'izayoi sakuya', 'sakuya izayoi', '十六夜咲夜',
    'wikipetan', 'wikipe-tan', '维基娘', '維基娘', 'ウィキペたん', 'wikipedia', 'wiki', '维基百科', '維基百科',
    'jimbo', 'wales', 'jimmy wales', 'jimbo wales', '吉米·威尔士', '吉米·威爾斯', '占美·威爾斯', 'user:jimbo wales'
];

const preventBotwar = (str) => {
    // 防止触发wm-bot2和linky-zh
    return str.replace(/wm-bot2/ig, '2tob-mw').replace(/(\[+|\]+|{+|}+)/g, (st, m) => m[0]);
};

module.exports = function (client) {
    client.addListener('message_tgbot', (from, to, text) => {
        let [, type, , name] = text.match(/^!(pia|mua)(\s+(.*)|\s*)$/i) || [];

        if (type) {
            let target = name;
            let output;

            if (target && target.length > 0) {
                name = target.toLowerCase();

                if (type.toLowerCase() === 'mua' && ENEMY.indexOf(name) === -1) {
                    // 我才不亲博丽神社的巫女呢！
                    output = random(MUA) + target;
                } else {
                    if (MYSELF.indexOf(name) > -1) {
                        target = from;
                        from = from.split('').reverse().join('');
                    }
                    output = random(PIA) + target;
                }
            } else {
                output = random(QAQ);
            }

            if (to === client.nick) {
                client.say(from, preventBotwar(output));
            } else {
                client.say(to, `${from}: ${preventBotwar(output)}`);
            }
        }
    });
};
