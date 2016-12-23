/**
 * @name Ping
 */
'use strict';

const Processor = require('./Processor.js');
module.exports = new Processor((handler, options = {}) => {
    return {
        'command#!ping': (from, to, param, context) => {
            if (handler.isPrivate(context)) {
                handler.reply(context, 'pong');
            }
        },
        'command#!pong': (from, to, param, context) => {
            handler.reply(context, 'ping', { noPrefix: true });
        },
        'command#!乒': (from, to, param, context) => {
            handler.reply(context, '乓', { noPrefix: true });
        },
        'command#!乓': (from, to, param, context) => {
            handler.reply(context, '乒', { noPrefix: true });
        },
        'command#!🌝': (from, to, param, context) => {
            handler.reply(context, '🌚', { noPrefix: true });
        },
        'command#!🌚': (from, to, param, context) => {
            handler.reply(context, '🌝', { noPrefix: true });
        },
        'command#!seija': (from, to, param, context) => {
            handler.reply(context, 'Reimu', { noPrefix: true });
        },
        'command#!poi': (from, to, param, context) => {
            handler.reply(context, 'poipoipoi', { noPrefix: true });
        },
    };
});
