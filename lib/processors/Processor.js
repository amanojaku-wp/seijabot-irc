/*
 * @name 消息处理器
 */

class Processor {
    constructor(factory) {
        this.factory = factory;
        this.map = new WeakMap();
    }

    attachTo(handler, options) {
        let funcs = this.factory(handler, options);
        this.map.set(handler, funcs);

        for (let event in funcs) {
            handler.on(event, funcs[event]);
        }

        return this;
    }

    detachFrom(handler) {
        let funcs = this.map.get(handler);
        if (funcs) {
            for (let event in funcs) {
                handler.removeListener(event, funcs[event]);
            }
            this.map.delete(handler);
        }

        return this;
    }
}

module.exports = Processor;
