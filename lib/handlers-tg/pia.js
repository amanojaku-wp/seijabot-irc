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

/*
const preventBotwar = (str) => {
    // 防止触发wm-bot2和linky-zh
    return str.replace(/wm-bot2/ig, '2tob-mw').replace(/(\[+|\]+|{+|}+)/g, (st, m) => m[0]);
};
*/

module.exports = function (app) {
    let output = random(QAQ);

    app.command('pia', (ctx) => {
        try {
            let text = ctx.message.text;
            let [, , name] = text.match(/^\/\S*(\s+(.*)|\s*)$/) || [];
            let from = ctx.message.from.first_name;

            if (name) {
                if (MYSELF.indexOf(name.toLowerCase()) > -1) {
                    output = random(PIA) + from;
                } else {
                    output = random(PIA) + name;
                }
            }
        } catch (e) {

        } finally {
            return ctx.reply(output, {
                reply_to_message_id: ctx.message.message_id,
            });
        }
    });

    app.command('mua', (ctx) => {
        let output = random(QAQ);
        try {
            let text = ctx.message.text;
            let [, , name] = text.match(/^\/\S*(\s+(.*)|\s*)$/) || [];

            if (name) {
                if (ENEMY.indexOf(name.toLowerCase()) === -1) {
                    // 我才不亲博丽神社的巫女呢！
                    output = random(MUA) + name;
                } else {
                    output = random(PIA) + name;
                }
            }
        } catch (e) {

        } finally {
            return ctx.reply(output, {
                reply_to_message_id: ctx.message.message_id,
            });
        }
    });
};
