/*
 * @name 使用通用接口处理Telegram消息
 *
 * options:
 * acceptedEvents: ['message', 'text', 'sticker', ...]
 */

const MessageHandler = require('./MessageHandler.js');

class TelegramMessageHandler extends MessageHandler {
    constructor (client, options = {}) {
        super();

        if (!client && !client.addListener) {
            throw ReferenceError('No Telegram client object');
        }

        this.type = 'telegram';

        this._client = client;
        this._client.addListener = this._client.on;
        this._username = options.username || '';

        let acceptedEvents = options.acceptEvents || ['text'];

        for (let e of acceptedEvents) {
            client.on(e, (ctx, next) => {
                if (this._enabled) {
                    if (ctx.message && ctx.chat) {
                        let message = ctx.message;
                        if (e !== 'message' && ctx.message[e]) {
                            message = ctx.message[e];
                        }

                        this.emit(e, ctx.message.from.id, ctx.chat.id, message, ctx);
                    } else {
                        this.emit(e, 0, 0, ctx);
                    }
                }
                return next();
            });
        }

        // 解析命令
        client.on('text', (ctx, next) => {
            if (ctx.message && ctx.chat && this._enabled) {
                let [, cmd, , param] = ctx.message.text.match(/^\/(\S*)(\s+(.*)|\s*)$/) || [];
                if (cmd) {
                    // 如果包含Bot名，判断是否为自己
                    let [, c, , n] = cmd.match(/^([^@]*)(|@(\S*))$/) || [];
                    if ((n && n.toLowerCase() === this._username.toLowerCase()) || !n) {
                        this.emit('command', ctx.message.from.id, ctx.chat.id, c, param || '', ctx);
                        this.emit(`command#${c}`, ctx.message.from.id, ctx.chat.id, param || '', ctx);
                    }
                }
            }
            return next();
        });
    }

    get enabled() {
        return this._enabled;
    }

    set enabled(value) {
        this._enabled = value && true;
    }

    get username() {
        return this._username;
    }

    say(target, message, options = {}) {
        this._client.telegram.sendMessage(target, message, options);
        return this;
    }

    say2(method, target, message, options = {}) {
        if (this._client.telegram[method]) {
            this._client.telegram[method](target, message, options);
        }
        return this;
    }

    reply(context, message, options = {}) {
        return this.reply2('sendMessage', context, message, options);
    }

    reply2(method, context, message, options = {}) {
        if ((context && context.chat && context.chat.id)) {
            if (this.isPrivate(context)) {
                this.say2(method, context.chat.id, message, options);
            } else {
                options.reply_to_message_id = context.message.message_id;
                this.say2(method, context.chat.id, message, options);
            }
        }

        return this;
    }

    isPrivate(context) {
        if (context && context.chat && context.chat.id) {
            return context.chat.id > 0;
        } else {
            return false;
        }
    }

    getMessageInfo(context) {
        if (context && context.message && context.message.from) {
            return {
                username: context.message.from.username || '',
                nick: `${context.message.from.first_name || ''} ${context.message.from.last_name || ''}`.trim(),
                from: context.message.from.id,
                to: context.chat.id,
            };
        } else {
            return null;
        }
    }

    getChatAdministrators(group) {
        return this._client.telegram.getChatAdministrators(group);
    }
}

module.exports = TelegramMessageHandler;
