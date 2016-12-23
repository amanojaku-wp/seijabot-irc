/*
 * @name 使用通用接口处理IRC消息
 */

const MessageHandler = require('./MessageHandler.js');

class IRCMessageHandler extends MessageHandler {
    constructor (client, options = {}) {
        super();

        if (!client || !client.addListener) {
            throw ReferenceError('No IRC client object');
        }

        this.type = 'irc';

        this._client = client;

        this.silent = options.silent && true;
        this.processForwardBot = options.processForwardBot && true;
        this.parseTgBot = options.parseTgBot;

        this.commandPrefixes = options.commandPrefixes || '@';
        this.defaultCommandPrefix = options.defaultCommandPrefix || '@';
        this._commandRegex = new RegExp(`^([${this.commandPrefixes}]\\S*)(\\s+(.*)|\\s*)$`);

        client.addListener('message', (from, to, text, message) => {
            if (!this._enabled || from === client.nick) {
                return;
            }

            // 在频道内保持沉默
            if (this.silent) {
                to = client.nick;
            }

            let [nick, newtext] = [from, text];

            // 解析传话机器人内容
            if (this.processForwardBot && typeof this.parseTgBot === 'function') {
                ({nick, text: newtext} = this.parseTgBot(from, text));
            }

            this.emit('text', nick, to, newtext, message);

            // 作为一条命令
            let [, cmd, , param] = newtext.match(this._commandRegex) || [];
            if (cmd) {
                if (cmd.startsWith(this.defaultCommandPrefix)) {
                    cmd = cmd.substring(this.defaultCommandPrefix.length);
                }

                this.emit('command', nick, to, cmd, param || '', message);
                this.emit(`command#${cmd}`, nick, to, param || '', message);
            }
        });
    }

    get enabled() {
        return this._enabled;
    }

    set enabled(value) {
        this._enabled = value && true;
    }

    say(target, message, options = {}) {
        this._client.say(target, message);
        return this;
    }

    reply(context, message, options = {}) {
        if (context && context.command === 'PRIVMSG') {
            if (context.args[0].startsWith('#') && !this.silent && !options.private) {
                if (options.noPrefix) {
                    this._client.say(context.args[0], `${message}`);
                } else {
                    this._client.say(context.args[0], `${context.nick}: ${message}`);
                }
            } else {
                this._client.say(context.nick, message);
            }
        }
        return this;
    }

    isPrivate(context) {
        if (context && context.command === 'PRIVMSG') {
            return !context.args[0].startsWith('#');
        } else {
            return false;
        }
    }

    getMessageInfo(context) {
        if (context) {
            return {
                username: context.nick || '',
                nick: context.nick || '',
                from: context.nick || '',
                to: context.args ? context.args[0] : null,
            };
        } else {
            return null;
        }
    }

    get chans() {
        return this._client.chans;
    }

    whois(nick, callback) {
        this._client.whois(nick, callback);
    }
}

module.exports = IRCMessageHandler;
