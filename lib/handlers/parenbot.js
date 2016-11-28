/**
 * @name Parenbot 自动补括号
 * @fileoverview 向parenbot致敬
 */
'use strict';

// 括号
// ○(￣^￣○)

const BRACKETS = (function () {
    let item = '()[]{}<>«»‹›“”‘’⌈⌉⌊⌋⌜⌝⌞⌟⁽⁾₍₎⎴⎵⏜⏝⏞⏟⏠⏡⟅⟆⟓⟔⟦⟧⟨⟩⟪⟫⟬⟭⟮⟯⦃⦄⦅⦆⦇⦈⦉⦊⦋⦌⦍⦎⦏⦐⦑⦒⦓⦔⦕⦖⦗⦘⧘⧙⧚⧛⧼⧽⸢⸣⸤⸥❨❩❪❫❬❭❰❱❮❯❲❳❴❵⸦⸧⸨⸩〔〕〖〗【】〘〙〚〛〝〟《》〈〉˂˃˱˲“”‘’｢｣「」『』（）［］｛｝＜＞｟｠︵︶︷︸︹︺︻︼︗︘︽︾︿﹀﹁ ﹂﹃﹄';
    let obj = {};
    for (let [x, y] of item.match(/../g)) {
        obj[x] = y;
    }
    return obj;
})();

const fillBrackets = function (str) {
    let stack = [];
    let top = -1;
    for (let ch of str) {
        if (BRACKETS[ch]) {
            stack.push(BRACKETS[ch]);
            top++;
        } else if (ch === stack[top]) {
            stack.pop();
            top--;
        }
    }
    return stack.reverse().join('');
};

module.exports = function(client) {
    client.addListener('message_tgbot', (from, to, text) => {
        // 不要处理自己的消息
        if (from !== client.nick) {
            let output = fillBrackets(text);
            if (output.length > 0) {
                output = `${output} ○(￣^￣○)`;
                if (to === client.nick) {
                    client.say(from, output);
                } else {
                    client.say(to, output);
                }
            }
        }
    });
};
