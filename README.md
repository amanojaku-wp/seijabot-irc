SeijaBot-irc
===

纯属蛋疼的机器人，同时运行于IRC的`#wikipedia-zh`频道和Telegram的`@wikipedia_zh`群组之中。

检查能否正常工作，使用`!乒`（因为ping已经被[Jimmy Xu](https://zh.wikipedia.org/wiki/User:Jimmy Xu)的机器人占领了……）。

如果频道把该Bot禁言了那么请私聊。

# IRC功能
以下功能可在频道内使用，也可和机器人私聊。但后者会被记录。

## 正经功能
1. 监视五分钟之内说过话然后跑掉的人（以便让tg那边知道情况）；
2. `@admin`（`@a`）：查看30分钟内在维基上面有活动的管理员；
3. `@blocked 用户名或IP`（`@b`）：查看用户是否遭到了封禁和全域锁定；
4. `@patroller`（`@pt`）：查看30分钟内在维基上面有活动的巡查员（不含管理员）；
5. `@rollbacker`（`@rb`）：查看30分钟内在维基上面有活动的回退员（不含管理员）；
6. `@autoreviewer`（`@ar`）：查看30分钟内在维基上面有活动的巡查豁免者（不含管理员和巡查員）；
7. `@ipbe IRC昵称`：尝试获取某个IRC用户的IP地址以便于确定是否被封禁，仅支持IPv4，名称区分大小写；
8. `@lastedit 用户名或IP`（`@le`）：查看用户的最后一次编辑；
9. `@usergroup 用户名`（`@ug`）：查看用户权限；
10. `@editcount 用户名`：给出用户的编辑次数；
11. `@lastrev 页面名`（`@lr`）：查看页面最后一次编辑情况；
12. `@pageview 条目名`（`@pv`）：查看页面浏览量；
13. `@spp 用户名`：查看账号建立时间。多个账号的话请用“|”分隔。

注意：目前一次只能查询一个用户/条目，`@spp`除外。

## 蛋疼功能
1. `!pia`：让机器人打人。
2. `!mua`：让机器人咬某人一口。机器人不咬[巫女](https://zh.moegirl.org/zh-hans/博丽灵梦)、[魔法使](https://zh.moegirl.org/zh-hans/雾雨魔理沙)、[女仆](https://zh.moegirl.org/zh-hans/十六夜咲夜)、[维基娘](https://zh.moegirl.org/zh-hans/维基娘)和[维基百科创始人](https://zh.wikipedia.org/wiki/%E5%90%89%E7%B1%B3%C2%B7%E5%A8%81%E7%88%BE%E6%96%AF)。
3. `!js`、`!eval`：执行一个JavaScript表达式，欢迎死循环、process、fs等恶意操作。

# Telegram功能
直接按一下“/”就知道了。

# 待加入功能
1. Google
2. 统计话痨
3. `@ip`、`@whois`
4. ……

# 其他
在Tools Lab上应该使用`/shared/bin/node`运行。另外特别感谢Kanashimi在Lab上放了个新版的Node.js。

# 隐私声明
1. 不记录频道聊天日志；
2. 私聊内容会被记录，但是仅用于调试。
