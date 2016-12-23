/**
 * @name 簡易傳話機器人
 */
'use strict';

const Processor = require('./Processor.js');
const { isTgBot, parseTgBot, random } = require('../misc.js');
const { htmlEscape } = require('../misc.js');

const pad = (num) => `00${num}`.substr(-2);
const rep = (str) => {
    str = str.replace(/\n/g, '');
    if (str.length > 10) {
        str = str.substring(0, 8) + '...';
    }
    return str;
};

const getNick = (user) => {
    if (user.username) {
        return user.username;
    } else {
        let t = user.first_name;
        if (user.last_name) {
            t += ' ' + user.last_name;
        }
        return t;
    }
};

module.exports = new Processor((handler, options = {}) => {
    let colorize = options.colorize || true;
    let userColor = options.userColor || 2;
    let fwdColor = options.fwdColor || 3;
    let replyColor = options.replyColor || 14;
    let miscColor = options.miscColor || 6;
    let paeeye = options.paeeye || true;

    const addColor = (str, color) => {
        if (colorize) {
            return `\x03${pad(color)}${str}\x0399`;
        } else {
            return str;
        }
    };

    const getText = (message) => {
        if (message.audio) {
            return '<audio>';
        } else if (message.photo) {
            return '<photo>';
        } else if (message.document) {
            return '<document>';
        } else if (message.game) {
            return '<game>';
        } else if (message.sticker) {
            return `${message.sticker.emoji}<sticker>`;
        } else if (message.video) {
            return '<video>';
        } else if (message.voice) {
            return '<voice>';
        } else if (message.contact) {
            return '<contact>';
        } else if (message.location) {
            return '<location>';
        } else if (message.venue) {
            return '<venue>';
        } else if (message.new_chat_member) {
            return '<newmember>';
        } else if (message.left_chat_member) {
            return '<leftmember>';
        } else if (message.text) {
            return message.text;
        } else {
            return '<message>';
        }
    };

    handler.handler2.addEvent('message');

    handler
        .addEvent(1, 'text')
        .addEvent(2, 'text')
        .addEvent(2, 'telegram_message');

    return {
        '1_text': (from, to, message, context) => {
            if (message.startsWith('//') && paeeye) {
                return;
            }

            handler.sendToGroup2(to, `[<b>${htmlEscape(from)}</b>] ${htmlEscape(message)}`, {
                parse_mode: 'html',
            });
        },
        '2_text': (from, to, message, context) => {
            if (message.startsWith('//') && paeeye) {
                return;
            }

            let name = getNick(context.message.from);
            let output = [];

            output.push(addColor(`[${name}] `, userColor));

            if (context.message.reply_to_message) {
                let rep = context.message.reply_to_message;
                let username2 = rep.from.username;
                let name2 = getNick(rep.from);
                let message2 = getText(rep);

                if (isTgBot(username2) && rep.text) {
                    let { nick, text } = parseTgBot(username2, message2);
                    [name2, message2] = [nick, text];
                }

                if (rep.text) {
                    output.push(addColor(`Re ${name2} 「${rep(message2)}」: `, replyColor));
                } else {
                    output.push(addColor(`Re ${name2} ${rep(message2)}: `, replyColor));
                }
            } else if (context.message.forward_from) {
                let username3 = context.message.forward_from.username;
                let name3 = getNick(context.message.forward_from);

                if (isTgBot(username3)) {
                    let { nick, text } = parseTgBot(username3, message);
                    [name3, message] = [nick, text];
                }

                output.push(addColor(`Fwd ${name3}: `, fwdColor));
            }

            // TODO: 将消息进行每150汉字的分割，而且如果消息太长则改为发txt文件
            output.push(message);

            handler.sendToGroup1(to, output.join(''));
        },
        '2_telegram_message': (ctx, next) => {
            let message = ctx.message;
            let name = getNick(message.from);
            let output = [];

            output.push(addColor(`[${name}] `, userColor));

            // TODO 下载文件，上传到图床上面，然后返回地址

            if (message.audio) {
                output.push(`<audio: ${message.audio.duration}">`);
            } else if (message.photo) {
                output.push(`<photo> (${message.photo.thumb.width} x ${message.photo.thumb.height})`);
            } else if (message.document) {
                output.push(`<document> ${message.document.file_name} (Size: ${message.document.file_size})`);
            } else if (message.sticker) {
                output.push(`${message.sticker.emoji}<sticker>`);
            } else if (message.video) {
                output.push(`<video> (${message.video.width} x ${message.video.height}, ${message.video.duration}")`);
            } else if (message.voice) {
                output.push(`<voice> (${message.duration}")`);
            } else if (message.contact) {
                output.push(`<contact> ${message.contact.first_name} (${message.contact.phone_number})`);
            } else if (message.location) {
                output.push(`<location> (${message.location.longitude}, ${message.location.latitude})`);
            } else if (message.new_chat_member) {
                let name2 = getNick(message.new_chat_member);
                if (name === name2) {
                    output = [addColor(name2, userColor), ' has joined.'];
                } else {
                    output = [addColor(name2, userColor), ' has added by ', name];
                }
            } else if (message.left_chat_member) {
                let name2 = getNick(message.left_chat_member);
                if (name === name2) {
                    output = [addColor(name2, userColor), ' has left.'];
                } else {
                    output = [addColor(name2, userColor), ' has removed by ', name];
                }
            } else {
                return next();
            }

            handler.sendToGroup1(ctx.chat.id, output.join(''));

            return next();
        },
        '2_command#command': (from, to, param, context) => {
            handler.sendToGroup1(context.chat.id, param);
        },
    };
});
