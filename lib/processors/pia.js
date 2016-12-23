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

// 防止触发wm-bot2和linky-zh
const preventBotwar = (str) => str.replace(/wm-bot2/ig, '2tob-mw').replace(/(\[+|\]+|{+|}+)/g, (st, m) => m[0]);

const pia = (name, from = '') => {
    if (name) {
        if (MYSELF.indexOf(name.toLowerCase()) > -1) {
            return random(PIA) + from;
        } else {
            return random(PIA) + name;
        }
    } else {
        return random(QAQ);
    }
};

const mua = (name) => {
    if (name) {
        // 我才不亲博丽神社的巫女呢！
        if (ENEMY.indexOf(name.toLowerCase()) === -1) {
            return random(MUA) + name;
        } else {
            return random(PIA) + name;
        }
    } else {
        return random(QAQ);
    }
};

const Processor = require('./Processor.js');
const processor = new Processor((handler, options = {}) => {
    const action = (func, param, context) => {
        let tmp = func(param, handler.getMessageInfo(context).username);
        if (options.preventBotwar) {
            return preventBotwar(tmp);
        } else {
            return tmp;
        }
    };

    return {
        'command#pia': (from, to, param, context) => {
            handler.reply(context, action(pia, param, context));
        },
        'command#!pia': (from, to, param, context) => {
            handler.reply(context, action(pia, param, context));
        },
        'command#mua': (from, to, param, context) => {
            handler.reply(context, action(mua, param, context));
        },
        'command#!mua': (from, to, param, context) => {
            handler.reply(context, action(mua, param, context));
        },
    };
});

module.exports = {
    pia,
    mua,
    processor,
};
