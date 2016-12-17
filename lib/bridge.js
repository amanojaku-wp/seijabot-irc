/*
 * @name IRC-Telegram 联动
 */

module.exports = (options) => {
    let irc = options.irc;
    let telegram = options.telegram;
    let map = options.map || {};

    let map2 = {};

    if (map) {
        for (let i in map) {
            map2[map[i]] = i;
        }
    }

    const getGroupId = (channel) => -map[channel];
    const getChannel = (groupid) => map2[-groupid];

    return {
        irc,
        telegram,
        getGroupId,
        getChannel,
        sendToIRC(groupid, message) {
            let chan = getChannel(groupid);
            if (chan) {
                irc.say(chan, message);
            }
        },
        sendToTelegram(channel, message, options = {}) {
            let groupid = getGroupId(channel);
            if (groupid) {
                telegram.telegram.sendMessage(groupid, message, options);
            }
        }
    };
};
