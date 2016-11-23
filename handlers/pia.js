var PIA = ['(╯‵△′)╯ ┻━┻ ', ' (╯°Д°)╯︵ ┻━┻ ', '(ノ=Д=)ノ┻━┻ ',
    '（/0口0）/┸-~~~~┸ ', '（/>///<）/~~~~~~~~`╧═╧ )',
    '(ノ—_—)ノ~┴————┴ ', '（/0口0）/┸-~~~~┸ '];
var MUA = ['(=￣ω￣=) ', 'o(*￣3￣)o ', '(ლ╹3╹)ლ', '(*´∀`)~♥`)'];
// 没给名字
var QAQ = ['QAQ', '╮(－_－)╭', '= =', '= =b', '(ﾟДﾟ≡ﾟДﾟ)?', ];

// 拒绝pia这些名字
var MYSELF = ['seija', 'kijin', 'kijinseija', 'kijin seija', 'seijakijin', 'seija kijin',
    'seijabot', '鬼人正邪', '天邪鬼', 'seija-bot', '逆襲的天邪鬼', '逆袭的天邪鬼',
    'user:逆襲的天邪鬼', 'user:逆袭的天邪鬼'];

var random = function (arr) {
    var n = arr.length;
    var i = parseInt(Math.random() * n);
    return arr[i];
};

module.exports = function (client) {
    client.addListener('message', function (from, to, message) {
        if (message.indexOf('!pia') === 0 || message.indexOf('!mua') === 0) {
            var matches = message.match(/!(pia|mua) (.*)/i);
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
                            break;
                        }
                    }
                    output = random(PIA) + target;
                } else {
                    output = random(MUA) + name;
                }
            } else {
                output = random(QAQ);
            }

            client.say(to, from + ': ' + output);
        }
    });
};
