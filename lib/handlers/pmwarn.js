/**
 * @name 提醒与机器人私聊的人：“我是机器人”
 */
'use strict';

var misc = require('../misc.js');
var pmWarnList = {};

module.exports = function(client) {
    client.addListener('pm', function (from, text) {
        misc.log('pm: ' + from + ' => ' + text);

        if (text.indexOf('!') === 0 || text.indexOf('@') === 0) {
            pmWarnList[from] = true;
        }

        if (text === '!help' || text === 'help') {
            client.say(from, '在頻道中使用或私聊: !乒, !pia, !mua, !eval, @editcount或@count（編輯次數）, @usergroup或@group（用戶組）, @pageview（頁面瀏覽量）, @lastedit或@last（用戶編輯）, @admin（在維基上有活動的管理員）, @blocked（用戶或IP是否被封禁）');
            pmWarnList[from] = true;
        }

        if (!pmWarnList[from]) {
            client.say(from, 'Hi，但是我是個機器人！輸入「help」查看命令列表。');
            pmWarnList[from] = true;
        }
    });
};
