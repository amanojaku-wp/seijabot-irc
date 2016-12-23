/**
 * @name 维基百科API
 */

'use strict';

const USERAGENT = 'SeijaBot-irc @ #wikipedia-zh';

const request = require('request').defaults({ timeout: 1000 });
const { isIP } = require('./misc.js');

/**
 * 从名称中提取维基计划，例如 :en:s:XXX
 * @param  {string} name 名称
 * @return {Object}
 */
const getSite = function (name) {
    return 'zh';
};

/**
 * 获取指定语言维基百科或其他维基项目的网址
 * @param  {string} site  代号，例如en、q、s等
 * @return {string}       网站网址
 */
const getSiteUrl = (site, after) => {
    if (!site) {
        site = '';
    }

    switch (site) {
        case '':
        case 'zh':
            return 'https://zh.wikipedia.org';
        case 'q':
            return 'https://zh.wikiquote.org';
        case 's':
            return 'https://zh.wikisource.org';
        case 'n':
            return 'https://zh.wikinews.org';
        case 'b':
            return 'https://zh.wikibooks.org';
        case 'c':
        case 'common':
        case 'commons':
            return 'https://commons.wikimedia.org';
        case 'd':
            return 'https://www.wikidata.org';
        case 'v':
            return 'https://zh.wikiversity.org';
        case 'm':
        case 'meta':
            return 'https://meta.wikimedia.org';
        case 'wikt':
            return 'https://zh.wiktionary.org';
        case 'lzh':
        case 'zh-classical':
            return 'https://zh-classical.wikipedia.org';
        case 'jp':
        case 'ja':
            return 'https://ja.wikipedia.org';
        case 'en':
            return 'https://en.wikipedia.org';
        default:
            // TODO 输入错误网址会爆炸
            return 'https://zh.wikipedia.org';
            //return 'https://' + site + '.wikipedia.org';
    }
};

/**
 * 规范化用户名，并去掉“User:”
 * @param  {string} name 用户名
 * @return {string}
 */
const normalizeName = (name) => {
    if (typeof name === 'string') {
        let newname = name.replace(/_/g, ' ').trim();

        if (newname.toLowerCase().startsWith('user:')) {
            newname = newname.substring(5);
        }

        return newname.substring(0, 1).toUpperCase() + newname.substring(1);
    } else {
        return '';
    }
};

/**
 * 在调用API产生错误时根据不同情况进行不同的回调
 * @param  {Function}   errorFunc 回调函数
 * @param  {object}     error     request()产生的error对象
 * @param  {object}     response  request()产生的response对象
 * @param  {string}     info      API错误文本，仅在没有error和response时生效
 */
const raiseError = (errorFunc, error, response, info) => {
    if (typeof errorFunc === 'function') {
        if (error) {
            errorFunc({ type: 'request', info: error.message });
        } else if (response && response.statusCode !== 200) {
            errorFunc({ type: 'HTTP', info: response.statusCode });
        } else if (info) {
            errorFunc({ type: 'API', info: info });
        } else {
            errorFunc({ type: 'unknown', info: null });
        }
    }
};

/**
 * 获取用户的编辑次数。只查询所给出的第一个用户。
 * @param  {string}   username 用户名
 * @param  {Function} callback 获取成功之后的回调函数，function (num) {}，-1表示无编辑或用户不存在
 * @param  {Function} failure  发生错误之后的回调函数，function (err) {}
 */
const editCount = (username, callback, failure) => {
    let url = getSiteUrl('zh') + '/w/api.php';

    request.post({
        url: url,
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
    }, (error, response, body) => {
        if (!error && response.statusCode === 200) {
            let data = JSON.parse(body);
            let editcount = -1;

            if (data.error) {
                raiseError(failure, null, null, data.error.info);
                return;
            }

            if (data.query && data.query.users) {
                let users = data.query.users;
                if (users && users[0] && users[0].editcount) {
                    editcount = users[0].editcount;
                }
            }

            if (typeof callback === 'function') {
                callback(editcount);
            }
        } else {
            raiseError(failure, error, response);
        }
    });
};

/**
 * 获取用户的用户组，只查询所给的第一个用户
 * @param  {string}   username 用户名
 * @param  {Function} callback 获取成功之后的回调函数，function (groups, blocked) {}
 * @param  {Function} failure  发生错误之后的回调函数，function (err) {}
 */
const userGroup = (username, callback, failure) => {
    var url = getSiteUrl('zh') + '/w/api.php';

    request.post({
        url: url,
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
    }, (error, response, body) => {
        if (!error && response.statusCode === 200) {
            let data = JSON.parse(body);

            let groups = [];
            let blocked = null;

            if (data.error) {
                raiseError(failure, null, null, data.error.info);
                return;
            }

            if (data.query && data.query.users) {
                let users = data.query.users;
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
            raiseError(failure, error, response);
        }
    });
};

/**
 * 获取用户的注册时间
 * @param  {string}   usernames 用户名
 * @param  {Function} callback 获取成功之后的回调函数，function (groups, blocked) {}
 * @param  {Function} failure  发生错误之后的回调函数，function (err) {}
 */
const userRegistration = (usernames, callback, failure) => {
    var url = getSiteUrl('zh') + '/w/api.php';

    request.post({
        url: url,
        headers: {
            'User-Agent': USERAGENT
        },
        form: {
            action: 'query',
            list: 'users',
            ususers: usernames,
            usprop: 'registration|blockinfo',
            format: 'json'
        }
    }, (error, response, body) => {
        if (!error && response.statusCode === 200) {
            let data = JSON.parse(body);

            let info = [];

            if (data.error) {
                raiseError(failure, null, null, data.error.info);
                return;
            }

            if (data.query && data.query.users) {
                let users = data.query.users;
                for (let u of users) {
                    if (u.missing === undefined) {
                        let o = { name: u.name, registration: u.registration };
                        if (u.blockedby) {
                            o.blocked = {
                                by: u.blockedby,
                                expiry: u.blockexpiry,
                                reason: u.blockreason
                            };
                        }
                        info.push(o);
                    } else {
                        info.push({ name: u.name, missing: true });
                    }
                }
            }

            if (typeof callback === 'function') {
                callback(info);
            }
        } else {
            raiseError(failure, error, response);
        }
    });
};

/**
 * 给出查看页面访问量的网址
 * @param  {string}   page     页面名
 * @param  {Function} callback 获取成功之后的回调函数，function (url) {}
 * @param  {Function} failure  目前并不会产生错误
 */
const pageView = (page, callback, failure) => {
    // TODO 直接給數據
    let project = getSiteUrl('zh').replace('https://', '');
    let url = `https://tools.wmflabs.org/pageviews/?project=${project}&pages=${page}`;

    callback(url);
};

/**
 * 获取用户的最后一次编辑情况
 * @param  {string}   username 用户名
 * @param  {Function} callback 获取成功之后的回调函数，function (article, time) {}
 * @param  {Function} failure  发生错误之后的回调函数，function (err) {}
 */
const lastEdit = (username, callback, failure) => {
    let url = getSiteUrl('zh') + '/w/api.php';

    request.post({
        url: url,
        headers: {
            'User-Agent': USERAGENT
        },
        form: {
            action: 'query',
            list: 'usercontribs|blocks',
            uclimit: 1,
            ucuser: username,
            bkusers: username,
            format: 'json'
        }
    }, (error, response, body) => {
        if (!error && response.statusCode === 200) {
            let data = JSON.parse(body);

            if (data.error) {
                raiseError(failure, null, null, data.error.info);
                return;
            }

            let article = null;
            let time = null;

            if (data.query && data.query.usercontribs) {
                let users = data.query.usercontribs;
                if (users && users[0] && users[0].title) {
                    article = users[0].title;
                    time = users[0].timestamp;
                }
            }

            let blocked = null;

            if (data.query && data.query.blocks) {
                let users = data.query.blocks;
                if (users[0] && users[0].id) {
                    blocked = {
                        by: users[0].by,
                        expiry: users[0].expiry,
                        reason: users[0].reason
                    };
                }
            }

            if (typeof callback === 'function') {
                callback(article, time, blocked);
            }
        } else {
            raiseError(failure, error, response);
        }
    });
};

/**
 * 检查在维基有活动的管理员、巡查员、回退员和巡查豁免者
 * @param  {string}   site     维基计划名
 * @param  {Function} callback 获取成功之后的回调函数，function (adminlist) {}
 * @param  {Function} failure  发生错误之后的回调函数，function (err) {}
 */
const onlineAdmins = (site, callback, failure) => {
    let url = getSiteUrl(site) + '/w/api.php';

    let now = new Date();
    let st = now.toISOString();
    now.setMinutes(now.getMinutes() - 30);
    let en = now.toISOString();

    // 检查最近变更
    request.post({
        url: url,
        headers: {
            'User-Agent': USERAGENT
        },
        form: {
            action: 'query',
            list: 'recentchanges|logevents',
            rcprop: 'user',
            rcstart: st,
            rcend: en,
            rcshow: '!bot|!anon',
            rclimit: 500,
            leprop: 'user',
            lestart: st,
            leend: en,
            lelimit: 500,
            format: 'json'
        }
    }, (error, response, body) => {
        if (!error && response.statusCode === 200) {
            let data = JSON.parse(body);

            if (data.error) {
                raiseError(failure, null, null, data.error.info);
                return;
            }

            let users = new Set();
            for (let change of data.query.recentchanges || []) {
                users.add(change.user);
            }
            for (let log of data.query.logevents || []) {
                users.add(log.user);
            }

            // 由于API只允许一次性查询50个名字，故将其分散
            let queue1 = [];
            let queue2 = [];
            let m = 0, n = 0;
            for (let user of users) {
                queue1.push(user);
                m++;
                if (m > 50) {
                    m=0;
                    n++;
                    queue2.push(queue1);
                    queue1 = [];
                }
            }
            if (queue1.length > 0) {
                queue2.push(queue1);
                n++;
            }

            let stop = false;
            let adminlist = [];
            let patroller = [];
            let autoreviewer = [];
            let rollbacker = [];
            const process = (error, response, body) => {
                if (!error && response.statusCode === 200) {
                    let data = JSON.parse(body);

                    if (data.error) {
                        raiseError(failure, null, null, data.error.info);
                        stop = true;
                        return;
                    }

                    for (let user of data.query.users || []) {
                        if (user.groups.indexOf('bot') === -1) {
                            if (user.groups.indexOf('sysop') > -1) {
                                adminlist.push(user.name);
                            } else {
                                if (user.groups.indexOf('patroller') > -1) {
                                    patroller.push(user.name);
                                }
                                if (user.groups.indexOf('autoreviewer') > -1) {
                                    autoreviewer.push(user.name);
                                }
                                if (user.groups.indexOf('rollbacker') > -1) {
                                    rollbacker.push(user.name);
                                }
                            }
                        }
                    }

                    n--;

                    if (n <= 0 && typeof callback === 'function') {
                        callback({
                            sysop: adminlist,
                            patroller: patroller,
                            autoreviewer: autoreviewer,
                            rollbacker: rollbacker
                        });
                    }
                } else {
                    raiseError(failure, error, response);
                    stop = true;
                }
            };

            // 查询用户权限
            for (let i=0; i<queue2.length && !stop; i++) {
                request.post({
                    url: url,
                    headers: {
                        'User-Agent': USERAGENT
                    },
                    form: {
                        action: 'query',
                        list: 'users',
                        ususers: queue2[i].join('|'),
                        usprop: 'groups',
                        format: 'json'
                    }
                }, process);
            }
        } else {
            raiseError(failure, error, response);
        }
    });
};

/**
 * 查看用户是否被封禁
 * @param  {string}   username 用户名/IP地址
 * @param  {Function} callback 获取成功之后的回调函数，function (本地情况, 全域情况, 用户名是否存在) {}
 * @param  {Function} failure  发生错误之后的回调函数，function (err) {}
 */
const showBlocked = (username, callback, failure) => {
    let url = getSiteUrl('zh') + '/w/api.php';
    const checkBlock = (isIP) => {
        let form = {
            action: 'query',
            list: 'blocks',
            format: 'json'
        };

        if (isIP) {
            form.list = 'blocks|globalblocks';
            form.bkip = username;
            form.bgip = username;
        } else {
            form.bkusers = username;
        }

        // 获取本地和全域封禁
        request.post({
            url: url,
            headers: {
                'User-Agent': USERAGENT
            },
            form: form
        }, (error, response, body) => {
            if (!error && response.statusCode === 200) {
                let data = JSON.parse(body);

                if (data.error) {
                    raiseError(failure, null, null, data.error.info);
                    return;
                }

                let localblock = null;
                let globalblock = null;

                if (data.query && data.query.blocks) {
                    let users = data.query.blocks;
                    if (users[0] && users[0].id) {
                        localblock = {
                            by: users[0].by,
                            expiry: users[0].expiry,
                            reason: users[0].reason
                        };
                    }
                }
                if (data.query && data.query.globalblocks) {
                    let users = data.query.globalblocks;
                    if (users[0] && users[0].id) {
                        globalblock = {
                            by: users[0].by,
                            address: users[0].address,
                            expiry: users[0].expiry,
                            reason: users[0].reason
                        };
                    }
                }

                if (!isIP) {
                    request.post({
                        url: 'https://meta.wikimedia.org/w/api.php',
                        headers: {
                            'User-Agent': USERAGENT
                        },
                        form: {
                            action: 'query',
                            list: 'logevents',
                            letype: 'globalauth',
                            letitle: `User:${username}@global`,
                            format: 'json'
                        }
                    }, (error, response, body) => {
                        if (!error && response.statusCode === 200) {
                            let data = JSON.parse(body);

                            if (data.error) {
                                raiseError(failure, null, null, data.error.info);
                                return;
                            }

                            if (data.query && data.query.logevents) {
                                for (let e of data.query.logevents) {
                                    if (e.action === 'setstatus' && e.params[0] === 'locked') {
                                        globalblock = {
                                            by: e.user,
                                            address: e.title,
                                            expiry: 'infinity',
                                            reason: e.comment
                                        };
                                        break;
                                    }
                                }
                            }

                            if (typeof callback === 'function') {
                                callback(localblock, globalblock, true);
                            }
                        } else {
                            raiseError(failure, error, response);
                        }
                    });
                } else {
                    if (typeof callback === 'function') {
                        callback(localblock, globalblock, true);
                    }
                }
            } else {
                raiseError(failure, error, response);
            }
        });
    };

    // 如果长得不像IP那么先看看用户是否存在
    if (isIP(username)) {
        checkBlock(true);
    } else {
        request.post({
            url: url,
            headers: {
                'User-Agent': USERAGENT
            },
            form: {
                action: 'query',
                list: 'users',
                ususers: username,
                format: 'json'
            }
        }, (error, response, body) => {
            if (!error && response.statusCode === 200) {
                let data = JSON.parse(body);

                if (data.error) {
                    raiseError(failure, null, null, data.error.info);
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
                raiseError(failure, error, response);
            }
        });
    }
};

/**
 * 查看页面的最后一个编辑者
 * @param  {string}   title    页面名称
 * @param  {Function} callback 回调函数
 * @param  {Function} failure  失败时的回调函数
 */
const lastRevision = (title, callback, failure) => {
    let url = getSiteUrl('zh') + '/w/api.php';

    request.post({
        url: url,
        headers: {
            'User-Agent': USERAGENT
        },
        form: {
            action: 'query',
            prop: 'revisions',
            titles: title,
            redirects: true,
            converttitles: true,
            format: 'json'
        }
    }, (error, response, body) => {
        if (!error && response.statusCode === 200) {
            let data = JSON.parse(body);

            let orinTitle = {};
            let convert = function (arr) {
                if (arr) {
                    for (var i=0; i<arr.length; i++) {
                        if (orinTitle[arr[i].from]) {
                            orinTitle[arr[i].to] = orinTitle[arr[i].from];
                        } else {
                            orinTitle[arr[i].to] = arr[i].from;
                        }
                    }
                }
            };

            if (data.error) {
                raiseError(failure, null, null, data.error.info);
                return;
            }

            convert(data.query.normalized);
            convert(data.query.converted);
            convert(data.query.redirects);

            let result = {};

            if (data.query && data.query.pages) {
                let pages = data.query.pages;
                for (let id in pages) {
                    let page = pages[id];
                    if (page.revisions && page.revisions[0]) {
                        result[orinTitle[page.title]] = {
                            title: page.title,
                            user: page.revisions[0].user,
                            timestamp: page.revisions[0].timestamp,
                            comment: page.revisions[0].comment
                        };
                    }
                }
            }

            if (typeof callback === 'function') {
                callback(result);
            }
        } else {
            raiseError(failure, error, response);
        }
    });
};

module.exports = {
    getSiteUrl,
    normalizeName,
    editCount,
    userGroup,
    pageView,
    lastEdit,
    onlineAdmins,
    showBlocked,
    lastRevision,
    userRegistration,
};
