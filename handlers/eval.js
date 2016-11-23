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
    var parseExpression = function (message) {
        // 安全要点：
        // 1. 防止调用全局函数
        // 2. 设定超时以免阻塞
        // 3. 防止输出过长文本

        var matches = message.match(/!(eval|js) (.*)/i);
        if (matches) {
            var exp = matches[2];

            try {
                var result = safeEval(exp, GLOBALFUNC, { timeout: 50 });
                var output;
                if (typeof result === 'function') {
                    output = '[Function]';
                } else if (typeof result === 'object') {
                    output = '[Object]';
                } else {
                    output = result.toString();
                }

                return output.substring(0, 200);
            } catch (e) {
                return '[Error]';
            }
        } else {
            return 'Syntax: !eval <JavaScript expression>';
        }
    };

    client.addListener('pm', function (from, message) {
        if (message.indexOf('!eval') === 0 || message.indexOf('!js') === 0) {
            client.say(from, parseExpression(message));
        }
    });

    client.addListener('message', function (from, to, message) {
        if (message.indexOf('!eval') === 0 || message.indexOf('!js') === 0) {
            client.say(to, from + ': ' + parseExpression(message));
        }
    });
};
