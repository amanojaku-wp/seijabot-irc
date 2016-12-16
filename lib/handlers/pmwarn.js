/**
 * @name 提醒与机器人私聊的人：“我是机器人”
 */
'use strict';

const log = require('../misc.js').log;
let pmWarnList = {};

module.exports = function(client) {
    client.addListener('pm', (from, text) => {
        log('pm: ' + from + ' => ' + text);

        if (text.startsWith('!') || text.startsWith('@')) {
            pmWarnList[from] = true;
        }

        if (text === '!help' || text === 'help') {
            client.say(from, '請進入 https://zh.wikipedia.org/wiki/User:天邪鬼的Bot/QueryBot 檢視所有命令。');
            //client.say(from, '在頻道中使用或私聊: !乒, !pia, !mua, !eval, @count（編輯次數）, @group（用戶組）, @pageview（頁面瀏覽量）, @lastedit（用戶編輯）, ');
            //client.say(from, '@admin（在維基上有活動的管理員）, @rollback（回退員）, @patroller（巡查員）')
            //client.say(from, '@blocked（用戶或IP是否被封禁）, @lastrev（頁面最後版本）, @spp（查看帳號創建時間，或對傀儡帳號排序，用豎線「|」分割）');
            pmWarnList[from] = true;
        }

        if (!pmWarnList[from]) {
            client.say(from, 'Hi，但是我是個機器人！輸入「help」查看命令列表。');
            pmWarnList[from] = true;
        }
    });
};
