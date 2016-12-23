/*
 * @name 给消息处理提供一个统一的接口
 *
 * 接受以下事件：
 *
 * text: from, to, message, context
 * command: from, to, command, param, context
 * command#命令: from, to, param, context
 */

const EventEmitter = require('events').EventEmitter;

class MessageHandler extends EventEmitter {
    constructor () {
        super();

        this.type = 'unknown';
        this._enabled = true;
        // this._client = undefined;
        this._events = new WeakMap();
        this._events2 = {};
    }

    get enabled() {
        return this._enabled;
    }

    set enabled(value) {
        this._enabled = value && true;
    }

    say(target, message, options) { return this; }
    reply(context, message, options) { return this; }

    isPrivate(context) { return false; }
    getMessageInfo(context) { return null; }

    onCommand(command, handler) {
        this.addListener(`command#${command}`, handler);
    }

    addEvent(event, callback) {
        let func;
        if (typeof callback === 'function') {
            func = (...params) => {
                callback(...params);
            };
            this._events.set(callback, func);
            this._client.addListener(event, func);
        } else if (!this._events2[event]) {
            func = (...params) => {
                this.emit(`${this.type}_${event}`, ...params);
            };
            this._events2[event] = func;
            this._client.addListener(event, func);
        }
        return this;
    }

    removeEvent(event, callback) {
        let func;
        if (callback) {
            func = this._events.get(callback);
        } else {
            func = this._events2[event];
        }
        if (func) {
            this._client.removeListener(func);
        }
        return this;
    }
}

module.exports = MessageHandler;
