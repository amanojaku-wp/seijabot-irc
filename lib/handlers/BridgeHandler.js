/*
 * @name 使用通用接口处理IRC与Telegram互联
 */

const EventEmitter = require('events').EventEmitter;

class BridgeHandler extends EventEmitter {
    constructor (handler1, handler2, groupMap = {}) {
        super();

        this.type = 'Bridge';

        this.handler1 = handler1;
        this.handler2 = handler2;
        this._map1 = groupMap;
        this._map2 = {};

        this._events_1 = new WeakMap();
        this._events2_1 = {};
        this._events_2 = new WeakMap();
        this._events2_2 = {};

        for (let i in groupMap) {
            this._map2[groupMap[i]] = i;
        }
    }

    convertToGroup1(gid) {
        return this._map2[gid];
    }

    convertToGroup2(gid) {
        return this._map1[gid];
    }

    sendToGroup1(from, message, options = {}) {
        if (this._map2[from]) {
            this.handler1.say(this._map2[from], message, options);
        }
        return this;
    }

    sendToGroup2(from, message, options = {}) {
        if (this._map1[from]) {
            this.handler2.say(this._map1[from], message, options);
        }
        return this;
    }

/*
    sendToGroup1(context, message, options = {}) {
        let info = this.handler2.getMessageInfo(context);
        if (info && this._map2[info.from]) {
            this.handler1.say(this._map2[info.from], message, options);
        }
        return this;
    }

    sendToGroup2(context, message, options = {}) {
        let info = this.handler1.getMessageInfo(context);
        if (info && this._map1[info.from]) {
            this.handler2.say(this._map1[info.from], message, options);
        }
        return this;
    }
*/

    addEvent(handlerId, event, callback) {
        let func;
        if (typeof callback === 'function') {
            func = (...params) => {
                callback(...params);
            };
            this[`_events_${handlerId}`].set(callback, func);
            this[`handler${handlerId}`].addListener(event, func);
        } else if (!this[`_events2_${handlerId}`][event]) {
            func = (...params) => {
                this.emit(`${handlerId}_${event}`, ...params);
            };
            this[`_events2_${handlerId}`][event] = func;
            this[`handler${handlerId}`].addListener(event, func);
        }
        return this;
    }

    removeEvent(handlerId, event, callback) {
        let func;
        if (callback) {
            func = this[`_events_${handlerId}`].get(callback);
        } else {
            func = this[`_events2_${handlerId}`][event];
        }
        if (func) {
            this[`handler${handlerId}`].removeListener(func);
        }
        return this;
    }
}

module.exports = BridgeHandler;
