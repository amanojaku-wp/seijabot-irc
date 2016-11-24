var safeEval = require('safe-eval');
var GLOBALFUNC = {
    e:      Math.E,
    E:      Math.E,
    pi:     Math.PI,
    PI:     Math.PI,
    abs:    Math.abs,
    acos:   Math.acos,
    arccos: Math.acos,
    asin:   Math.asin,
    arcsin: Math.asin,
    atan:   Math.atan,
    arctan: Math.atan,
    atan2:  Math.atan2,
    ceil:   Math.ceil,
    cos:    Math.cos,
    exp:    Math.exp,
    floor:  Math.floor,
    log:    Math.log,
    max:    Math.max,
    min:    Math.min,
    pow:    Math.pow,
    random: Math.random,
    round:  Math.round,
    sin:    Math.sin,
    sqrt:   Math.sqrt,
    tan:    Math.tan
};

module.exports = function (client) {
    var parseExpression = function (text) {
        // 安全要点：
        // 1. 防止调用全局函数，不过，为了方便当计算器使，Math还是要全局的；
        // 2. 设定超时以免阻塞；
        // 3. 防止输出过长文本。

        var matches = text.match(/!(eval|js) (.*)/i);
        if (matches) {
            var exp = matches[2];

            try {
                var result = safeEval(exp, GLOBALFUNC, { timeout: 50 });
                var output;
                if (result === undefined) {
                    output = 'undefined';
                } else if (result === null) {
                    output = 'null';
                } else if (typeof result === 'function') {
                    output = '[Function]';
                } else if (typeof result === 'object') {
                    output = '[Object]';
                } else {
                    output = result.toString();
                }

                if (output.length > 230) {
                    output = output.substring(0, 200) + '...此處略去' + (output.length-200) + '個字';
                }

                return output;
            } catch (e) {
                return '[Error]';
            }
        } else {
            return '語法是「!eval <JavaScript表達式>」';
        }
    };

    client.addListener('message_tgbot', function (from, to, text) {
        if (text.indexOf('!eval') === 0 || text.indexOf('!js') === 0) {
            if (to === client.nick) {
                client.say(from, parseExpression(text));
            } else {
                client.say(to, from + ': ' + parseExpression(text));
            }
        }
    });
};
