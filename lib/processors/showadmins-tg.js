/**
 * @name 列举群中的管理员
 */
'use strict';

const { htmlEscape } = require('../misc.js');
const Processor = require('./Processor.js');
module.exports = new Processor((handler, options = {}) => {
    return {
        'command#showtgadmins': (from, to, param, context) => {
            if (!handler.isPrivate(context)) {
                handler.getChatAdministrators(to).then((admins) => {
                    let output = [];

                    for (let admin of admins) {
                        if (admin.user) {
                            let username = admin.user.username || '';
                            if (!username.toLowerCase().endsWith('bot')) {
                                let nick = `@${username}` || `${admin.user.first_name} ${admin.user.last_name}`;

                                if (admin.status === 'creator') {
                                    output.push(htmlEscape(`(@) ${nick}`));
                                } else {
                                    output.push(htmlEscape(`(+) ${nick}`));
                                }
                            }
                        }
                    }

                    output.sort();
                    output.unshift('<b>本群組中的管理員：</b><pre>');
                    output.push('</pre>');

                    handler.reply(context, output.join('\n'), {
                        parse_mode: 'html',
                    });
                });
            } else {
                handler.reply(context, '請在群組中使用本功能。');
            }
        },
    };
});
