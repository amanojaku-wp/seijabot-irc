/**
 * 这才是机器人的正经活
 *
 * 已知问题：
 * 1. 给重活会造成阻塞……
 * 2. 给出错误的网址也会造成阻塞（暂时改成白名单以回避该问题）
 */
var request = require('request');
var USERAGENT = 'SeijaBot-irc @ #wikipedia-zh';

var CRY = ['T_T', 'TAT', '( ´╥ω╥`)', '(ＴДＴ)', 'Orz'];
var NOTFOUND = ['(‘；ω；´) (ノω・、)', '( ´◔ ‸◔\')', 'o(￣ヘ￣o＃).', '_(:3」∠)_', '(#ﾟДﾟ)'];

var random = function (arr) {
    var n = arr.length;
    var i = parseInt(Math.random() * n);
    return arr[i];
};

var formatDate = function (date) {
    if (date === 'infinity') {
        return '無限期';
    } else if (date.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/)) {
        return date.substring(0,10) + ' ' + date.substring(11,19) + ' (UTC)';
    } else if (date.match(/^\d{14}$/)) {
        return date.replace(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1-$2-$3 $4:$5:$6 (UTC)');
    } else {
        return date;
    }
};

// 为防止爆炸，目前只能访问 zh.wikipedia.org
var getSiteUrl = function (site, after) {
    if (!after) {
        after = '';
    }

    if (site) {
        if (site.indexOf('https://') === 0 || site.indexOf('http://') === 0) {
            return site;
        } else {
            switch (site) {
                case '':
                case 'zh':
                    return 'https://zh.wikipedia.org' + after;
                case 'q':
                    return 'https://zh.wikiquote.org' + after;
                case 's':
                    return 'https://zh.wikisource.org' + after;
                case 'n':
                    return 'https://zh.wikinews.org' + after;
                case 'b':
                    return 'https://zh.wikibooks.org' + after;
                case 'c':
                case 'common':
                case 'commons':
                    return 'https://commons.wikimedia.org' + after;
                case 'd':
                    return 'https://www.wikidata.org' + after;
                case 'v':
                    return 'https://zh.wikiversity.org' + after;
                case 'm':
                case 'meta':
                    return 'https://meta.wikimedia.org' + after;
                case 'wikt':
                    return 'https://zh.wiktionary.org' + after;
                case 'lzh':
                case 'zh-classical':
                    return 'https://zh-classical.wikipedia.org' + after;
                case 'jp':
                case 'ja':
                    return 'https://ja.wikipedia.org' + after;
                case 'en':
                    return 'https://en.wikipedia.org' + after;
                default:
                    // TODO 输入错误网址会爆炸
                    return 'https://zh.wikipedia.org' + after;
                    //return 'https://' + site + '.wikipedia.org' + after;
            }
        }
    } else {
        return 'https://zh.wikipedia.org' + after;
    }
};

var getEditCount = function (username, site, callback, error) {
    var url = getSiteUrl(site, '/w/api.php');

    request.post({
        url: url,
        timeout: 1000,
        headers: {
            'User-Agent': USERAGENT
        },
        form: {
            action: 'query',
            list: 'users',
            ususers: username,
            usprop: 'editcount',
            format: 'json'
        }
    }, function (error, response, body) {
        if (!error && response.statusCode === 200) {
            var data = JSON.parse(body);

            var editcount = -1;

            if (data.error) {
                if (typeof error === 'function') {
                    error();
                }
                return;
            }

            if (data.query && data.query.users) {
                var users = data.query.users;
                if (users && users[0] && users[0].editcount) {
                    editcount = users[0].editcount;
                }
            }

            if (typeof callback === 'function') {
                callback(editcount);
            }
        } else {
            if (typeof error === 'function') {
                error();
            }
        }
    });
};

var getUserGroup = function (username, site, callback, error) {
    var url = getSiteUrl(site, '/w/api.php');

    request.post({
        url: url,
        timeout: 1000,
        headers: {
            'User-Agent': USERAGENT
        },
        form: {
            action: 'query',
            list: 'users',
            ususers: username,
            usprop: 'groups|blockinfo',
            format: 'json'
        }
    }, function (error, response, body) {
        if (!error && response.statusCode === 200) {
            var data = JSON.parse(body);

            var groups = [];
            var blocked = null;


            if (data.error) {
                if (typeof error === 'function') {
                    error();
                }
                return;
            }

            if (data.query && data.query.users) {
                var users = data.query.users;
                if (users && users[0] && users[0].groups) {
                    groups = users[0].groups.sort();

                    // groups[0]是'*'，所以需要移除
                    groups.shift();

                    if (users[0].blockedby) {
                        blocked = {
                            by: users[0].blockedby,
                            expiry: users[0].blockexpiry,
                            reason: users[0].blockreason
                        };
                    }
                }
            }

            if (typeof callback === 'function') {
                callback(groups, blocked);
            }
        } else {
            if (typeof error === 'function') {
                error();
            }
        }
    });
};

var getPageView = function (page, site, callback, error) {
    // TODO 直接給數據
    var project = getSiteUrl(site).replace('https://', '');
    var url = 'https://tools.wmflabs.org/pageviews/?project=' + project + '&pages=' + page;

    callback(url);
};

var getLastEdit = function (username, site, callback, error) {
    var url = getSiteUrl(site, '/w/api.php');

    request.post({
        url: url,
        timeout: 1000,
        headers: {
            'User-Agent': USERAGENT
        },
        form: {
            action: 'query',
            list: 'usercontribs',
            uclimit: 1,
            ucuser: username,
            format: 'json'
        }
    }, function (error, response, body) {
        if (!error && response.statusCode === 200) {
            var data = JSON.parse(body);

            if (data.error) {
                if (typeof error === 'function') {
                    error();
                }
                return;
            }

            var article = null;
            var time = null;

            if (data.query && data.query.usercontribs) {
                var users = data.query.usercontribs;
                if (users && users[0] && users[0].title) {
                    article = users[0].title;
                    time = users[0].timestamp;
                }
            }

            if (typeof callback === 'function') {
                callback(article, time);
            }
        } else {
            if (typeof error === 'function') {
                error();
            }
        }
    });
};

var getOnlineAdmins = function (site, callback, error) {
    var users = [];
    var url = getSiteUrl(site, '/w/api.php');

    var now = new Date();
    var st = now.toISOString();
    now.setMinutes(now.getMinutes() - 30);
    var en = now.toISOString();

    // 检查最近变更
    request.post({
        url: url,
        timeout: 1000,
        headers: {
            'User-Agent': USERAGENT
        },
        form: {
            action: 'query',
            list: 'recentchanges',
            rcprop: 'user',
            rcstart: st,
            rcend: en,
            rcshow: '!bot|!anon',
            rclimit: 500,
            format: 'json'
        }
    }, function (error, response, body) {
        if (!error && response.statusCode === 200) {
            var data = JSON.parse(body);

            if (data.error || !(data.query && data.query.recentchanges)) {
                if (typeof error === 'function') {
                    error();
                }
                return;
            }

            var users = {};
            var changes = data.query.recentchanges;
            var i;
            for (i=0; i<changes.length; i++) {
                users[changes[i].user] = true;
            }

            // 检查日志
            request.post({
                url: url,
                timeout: 1000,
                headers: {
                    'User-Agent': USERAGENT
                },
                form: {
                    action: 'query',
                    list: 'logevents',
                    leprop: 'user',
                    lestart: st,
                    leend: en,
                    lelimit: 500,
                    format: 'json'
                }
            }, function (error, response, body) {
                if (!error && response.statusCode === 200) {
                    data = JSON.parse(body);

                    if (data.error || !(data.query && data.query.logevents)) {
                        if (typeof error === 'function') {
                            error();
                        }
                        return;
                    }

                    changes = data.query.logevents;
                    for (i=0; i<changes.length; i++) {
                        users[changes[i].user] = true;
                    }

                    var users2 = [];
                    for (i in users) {
                        users2.push(i);
                    }

                    // 查询用户权限
                    request.post({
                        url: url,
                        timeout: 1000,
                        headers: {
                            'User-Agent': USERAGENT
                        },
                        form: {
                            action: 'query',
                            list: 'users',
                            ususers: users2.join('|'),
                            usprop: 'groups',
                            format: 'json'
                        }
                    }, function (error, response, body) {
                        if (!error && response.statusCode === 200) {
                            data = JSON.parse(body);
                            var adminlist = [];

                            if (data.error || !(data.query && data.query.users)) {
                                if (typeof error === 'function') {
                                    error();
                                }
                                return;
                            }

                            users = data.query.users;
                            if (!users) {
                                users = [];
                            }
                            for (i = 0; i<users.length; i++) {
                                var user = users[i];
                                if (users[i].groups.indexOf('sysop') > -1 && users[i].groups.indexOf('bot') === -1) {
                                    adminlist.push(users[i].name);
                                }
                            }

                            if (typeof callback === 'function') {
                                callback(adminlist);
                            }
                        } else {
                            if (typeof error === 'function') {
                                error();
                            }
                        }
                    });
                } else {
                    if (typeof error === 'function') {
                        error();
                    }
                }
            });
        } else {
            if (typeof error === 'function') {
                error();
            }
        }
    });
};

var getBlocked = function (username, site, callback, error) {
    var url = getSiteUrl(site, '/w/api.php');
    var checkBlock = function (isIP) {
        var form = {
            action: 'query',
            list: 'blocks',
            format: 'json'
        };

        if (isIP) {
            form.bkip = username;
        } else {
            form.bkusers = username;
        }

        // 获取本地封禁
        request.post({
            url: url,
            timeout: 1000,
            headers: {
                'User-Agent': USERAGENT
            },
            form: form
        }, function (error, response, body) {
            if (!error && response.statusCode === 200) {
                var data = JSON.parse(body);

                if (data.error) {
                    if (typeof error === 'function') {
                        error();
                    }
                    return;
                }

                var localblock = null;
                if (data.query && data.query.blocks) {
                    var users = data.query.blocks;
                    if (users && users[0] && users[0].id) {
                        localblock = {
                            by: users[0].by,
                            expiry: users[0].expiry,
                            reason: users[0].reason
                        };
                    }
                }

                // 如果是个IP，则获取其全域封禁情况。
                // 既然判断IP比较麻烦，而且非法数据不会导致爆炸……
                request.post({
                    url: url,
                    timeout: 1000,
                    headers: {
                        'User-Agent': USERAGENT
                    },
                    form: {
                        action: 'query',
                        list: 'globalblocks',
                        bgip: username,
                        format: 'json'
                    }
                }, function (error, response, body) {
                    if (!error && response.statusCode === 200) {
                        data = JSON.parse(body);

                        var globalblock = null;
                        if (data.query && data.query.globalblocks) {
                            users = data.query.globalblocks;
                            if (users && users[0] && users[0].id) {
                                globalblock = {
                                    by: users[0].by,
                                    address: users[0].address,
                                    expiry: users[0].expiry,
                                    reason: users[0].reason
                                };
                            }
                        }

                        if (typeof callback === 'function') {
                            callback(localblock, globalblock, true);
                        }
                    } else {
                        if (typeof error === 'function') {
                            error();
                        }
                    }
                });
            } else {
                if (typeof error === 'function') {
                    error();
                }
            }
        });
    };

    // 如果长得不像IP那么先看看用户是否存在
    // TODO 这里只是粗略判断，实际应当准确地判断
    if (username.match(/^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)(|\/1[6-9]|\/2\d|\/3[0-2])$/) ||
        username.match(/^[0-9a-fA-F:]*(|\/19|\/[2-9]\d|\/1[01]\d|\/12[0-8])$/)) {
        checkBlock(true);
    } else {
        request.post({
            url: url,
            timeout: 1000,
            headers: {
                'User-Agent': USERAGENT
            },
            form: {
                action: 'query',
                list: 'users',
                ususers: username,
                format: 'json'
            }
        }, function (error, response, body) {
            if (!error && response.statusCode === 200) {
                var data = JSON.parse(body);

                if (data.error) {
                    if (typeof error === 'function') {
                        error();
                    }
                    return;
                }

                if (data.query && data.query.users && data.query.users[0] && data.query.users[0].userid) {
                    checkBlock(false);
                } else {
                    if (typeof callback === 'function') {
                        callback(null, null, false);
                    }
                }
            } else {
                if (typeof error === 'function') {
                    error();
                }
            }
        });
    }
};

module.exports = function (client) {
    var output = function (from, to, text) {
        if (to) {
            client.say(to, from + ': ' + text);
        } else {
            client.say(from, text);
        }
    };

    var lastCommand = '';
    var fuckId = null;          // 应对因阻塞而无法查询的情况。

    var recordLastCommand = function (command, from, to) {
        lastCommand = command;
        fuckId = setTimeout(function () {
            console.error(new Date() + ' 执行 ' + lastCommand + ' 时发生阻塞');
            output(from, to, '堵車了' + random(CRY));
            lastCommand = '';
            fuckId = null;
        }, 5000);
    };

    var clearLastCommand = function () {
        lastCommand = '';
        if (fuckId) {
            clearTimeout(fuckId);
            fuckId = null;
        }
    };

    var getSite = function (str) {
        // TODO 为了防止意外爆炸，现在只允许zh.wikipedia.org
        return 'zh';

        /*
        // 获取参数中的网站名，但是拒绝网址
        if (str.indexOf('|') > -1) {
            var site = str.substring(str.indexOf('|')+1);
            if (site.indexOf('.') > -1 || site.indexOf('/') > -1) {
                return 'zh';
            } else {
                return site;
            }
        } else {
            return 'zh';
        }
        */
    };

    var extractUserName = function (str) {
        var i = str.toLowerCase().indexOf('user:');
        if (i === 0) {
            return str.substring(5).split('|')[0].trim();
        } else {
            return str.split('|')[0].trim();
        }
    };

    var handle = function (from, to, text) {
        var matches = text.match(/^@(.*?)(| (.*))$/);
        if (matches) {
            var cry = function () {
                output(from, to, '出錯了' + random(CRY));
                clearLastCommand();
            };

            // 防止一次性提交很多造成堵塞
            if (lastCommand !== '') {
                output(from, to, random(NOTFOUND) + '先等一等好嗎');
                return;
            }

            var name, i;
            var command = matches[1];
            var param = matches[3];
            if (param) {
                param = matches[3].trim();
            } else {
                param = '';
            }

            console.log('receive command ' + text);

            switch (command.toLowerCase()) {
                case 'count':
                case 'editcount':
                    name = extractUserName(param);
                    if (name !== '') {
                        recordLastCommand(text, from, to);
                        getEditCount(name, getSite(param), function (num) {
                            clearLastCommand();
                            if (num === -1) {
                                output(from, to, random(NOTFOUND) + '並沒找到');
                            } else {
                                output(from, to, 'User:' + name + ': ' + num + '次編輯 [ 詳見 https://tools.wmflabs.org/xtools-ec/?user=' + name + '&project=zh.wikipedia.org ]');
                            }
                        }, cry);
                    } else {
                        output(from, to, '用法：@count 用戶名');
                    }
                    break;

                case 'group':
                case 'usergroup':
                    name = extractUserName(param);
                    if (name !== '') {
                        recordLastCommand(text, from, to);
                        getUserGroup(name, getSite(param), function (groups, blocked) {
                            clearLastCommand();
                            if (groups.length > 0) {
                                output(from, to, 'User:' + name + ' => ' + groups.join(' '));

                                if (blocked) {
                                    output(from, to, 'User:' + name + '已被' + blocked.by + '封禁至' +
                                        formatDate(blocked.expiry) + '（' + blocked.reason + '）');
                                }
                            } else {
                                output(from, to, random(NOTFOUND) + '並沒找到');
                            }
                        }, cry);
                    } else {
                        output(from, to, '用法：@group 用戶名');
                    }
                    break;

                case 'pageview':
                    getPageView(param.split('|')[0], getSite(param), function (url) {
                        output(from, to, url);
                    }, cry);
                    break;

                case 'last':
                case 'lastedit':
                    name = extractUserName(param);
                    if (name !== '') {
                        recordLastCommand(text, from, to);
                        getLastEdit(name, getSite(param), function (article, time) {
                            clearLastCommand();
                            if (article) {
                                output(from, to, 'User:' + name + ' 最後一次編輯是「' + article + '」（' + formatDate(time) + '）');
                            } else {
                                output(from, to, random(NOTFOUND) + '用戶不存在或者沒做出編輯');
                            }
                        }, cry);
                    } else {
                        output(from, to, '用法：@last 用戶名/IP');
                    }
                    break;

                case 'admin':
                case 'admins':
                    recordLastCommand(text, from, to);
                    getOnlineAdmins(getSite('|' + param), function (names) {
                        clearLastCommand();
                        if (names.length > 0) {
                            output(from, to, '半小時內有在維基活動的管理員：' + names.join('、'));
                        } else {
                            output(from, to, random(NOTFOUND) + '現在維基上面沒有管理員……');
                        }
                    }, cry);
                    break;

                case 'blocked':
                case 'block?':
                    name = extractUserName(param);
                    if (name !== '') {
                        recordLastCommand(text, from, to);
                        getBlocked(name, getSite(param), function (localblock, globalblock, userexists) {
                            clearLastCommand();
                            if (userexists) {
                                if (localblock) {
                                    output(from, to, 'User:' + name + '已被' + localblock.by + '封禁至' +
                                        formatDate(localblock.expiry) + '（' + localblock.reason + '）');
                                }
                                if (globalblock) {
                                    output(from, to, globalblock.address + '已被' + globalblock.by + '全域封禁至' +
                                        formatDate(globalblock.expiry) + '（' + globalblock.reason + '）');
                                }
                                if (!(localblock || globalblock)) {
                                    output(from, to, random(NOTFOUND) + '現在並沒有被封禁');
                                }
                            } else {
                                output(from, to, random(NOTFOUND) + '用戶不存在');
                            }
                        }, cry);
                    } else {
                        output(from, to, '用法：@blocked 用戶名/IP');
                    }
                    break;

                default:
                    clearLastCommand();
            }
        }
    };

    client.addListener('message_tgbot', function (from, to, text) {
        if (to === client.nick) {
            handle(from, null, text);
        } else {
            handle(from, to, text);
        }
    });
};
