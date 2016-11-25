/**
 * @name Eval功能
 * @fileoverview 如果safe-eval仍然不能保证安全那么就弃用……
 */
'use strict';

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
    // 防止在旧版Node.js中启用，否则会出现安全性问题
    if (parseInt(process.version.substring(1,3)) < 7) {
        return;
    }

    /**
     * 从IRC命令中提取表达式并进行计算
     *
     * 安全性处理：
     * 1. 防止访问全局变量、全局函数；
     * 2. 只允许执行50ms，否则(function () { while(1); })()……
     * 3. 防止输出过长文本
     *
     * @param  {string} text 聊天内容
     * @return {[type]}      [description]
     */
    var parseExpression = function (text) {
        var matches = text.match(/!(eval|js) (.*)/);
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

                // 防止输出过长
                if (output.length > 140) {
                    output = output.substring(0, 100) + '...此處略去' + (output.length-100) + '個字';
                }

                return output;
            } catch (e) {
                return '[Error]';
            }
        } else {
            return '語法：!eval <JavaScript表達式>';
        }
    };

    client.addListener('message_tgbot', function (from, to, text) {
        if (text.indexOf('!eval ') === 0 || text.indexOf('!js ') === 0) {
            if (to === client.nick) {
                client.say(from, parseExpression(text));
            } else {
                client.say(to, from + ': ' + parseExpression(text));
            }
        }
    });
};
