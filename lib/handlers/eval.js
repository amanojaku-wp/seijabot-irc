/**
 * @name Eval功能
 */
'use strict';

const safeEval = require('safe-eval');
const BADGUY = '命令已執行，然而並沒有起作用 ╮(￣▽￣)╭';

const fakeFunc = () => fakeObj;
const fakeObj = new Proxy(fakeFunc, {
    get(target, property) {
        return fakeObj;
    }
});

const GLOBALFUNC = {
    // 数学函数
    e:      Math.E,
    E:      Math.E,
    pi:     Math.PI,
    PI:     Math.PI,
    abs:    Math.abs,
    acos:   Math.acos,
    acosh:  Math.acosh,
    arccos: Math.acos,
    asin:   Math.asin,
    asinh:  Math.asinh,
    arcsin: Math.asin,
    atan:   Math.atan,
    atanh:  Math.atanh,
    arctan: Math.atan,
    atan2:  Math.atan2,
    cbrt:   Math.cbrt,
    ceil:   Math.ceil,
    cos:    Math.cos,
    cosh:   Math.cosh,
    exp:    Math.exp,
    floor:  Math.floor,
    hypot:  Math.hypot,
    imul:   Math.imul,
    log:    Math.log,
    log2:   Math.log2,
    log10:  Math.log10,
    max:    Math.max,
    min:    Math.min,
    pow:    Math.pow,
    random: Math.random,
    round:  Math.round,
    sign:   Math.sign,
    sin:    Math.sin,
    sinh:   Math.sinh,
    sqrt:   Math.sqrt,
    tan:    Math.tan,
    tanh:   Math.tanh,
    trunc:  Math.trunc,

    // 虚假的nodejs全局变量
    require: fakeObj,
    process: fakeObj,
    Buffer: fakeObj,
    setImmediate: fakeObj,
    setInterval: fakeObj,
    setTimeout: fakeObj,
    clearImmediate: fakeObj,
    clearInterval: fakeObj,
    clearTimeout: fakeObj,
    console: fakeObj,
    module: fakeObj,
    global: fakeObj,
};

module.exports = function (client) {
    // 防止在旧版Node.js中启用，否则会出现安全性问题
    if (parseInt(process.version.substring(1,3)) < 6) {
        return;
    }

    /**
     * 计算表达式，然后进行适当处理以通过IRC发布
     *
     * 安全性处理：
     * 1. 防止访问全局变量、全局函数；
     * 2. 只允许执行50ms，否则(function () { while(1); })()……
     * 3. 防止输出过长文本
     *
     * @param  {string} exp  表达式
     * @return {string}      计算结果
     */
    const parseExpression = function (exp) {
        try {
            var result = safeEval(exp, GLOBALFUNC, { timeout: 50 });
            var output;
            if (result === undefined) {
                output = 'undefined';
            } else if (result === null) {
                output = 'null';
            } else if (result === fakeObj) {
                output = BADGUY;
            } else if (typeof result === 'function') {
                output = '[Function]';
            } else if (result instanceof Array) {
                output = '[Array]';
            } else if (result instanceof RegExp) {
                output = '[RegExp]';
            } else if (result instanceof Error) {
                output = '[Error]';
            } else if (result instanceof Date) {
                output = result.toString();
            } else if (typeof result === 'object') {
                output = '[Object]';
            } else {
                output = result.toString();
            }

            // 處理 \n——防止 Flood
            output = output.replace(/\n/g, '\\n');

            // 防止输出过长
            if (output.length > 140) {
                output = output.substring(0, 100) + `...此處略去${output.length-100}個字`;
            }

            return output;
        } catch (e) {
            if (e && e.name && typeof e.name === 'string') {
                return `[${e.name.replace(/\n/g, '\\n').substring(0, 30)}]`;
            } else {
                return '[Error]';
            }
        }
    };

    client.addListener('message_tgbot', (from, to, text) => {
        // 从IRC命令中提取表达式
        let [, cmd, , exp] = text.match(/^!(eval|js)(\s+(.*)|\s*)$/) || [];
        let output = null;

        if (exp) {
            output = parseExpression(exp);
        } else if (cmd) {
            output = '語法：!eval <JavaScript表達式>';
        } else {
            return;
        }

        if (to === client.nick) {
            client.say(from, output);
        } else {
            client.say(to, `${from}: ${output}`);
        }
    });
};
