SeijaBot-irc
===

纯属蛋疼的机器人，运行于IRC的`#wikipedia-zh`频道之中。

检查能否正常工作，使用`!乒`（因为ping已经被[Jimmy Xu](https://zh.wikipedia.org/wiki/User:Jimmy Xu)的机器人占领了……）。

# 功能
以下功能可在频道内使用，也可和机器人私聊。但后者会被记录。

## 正经功能
1. 监视五分钟之内说过话然后跑掉的人（以便让tg那边知道情况）；
2. `@editcount 用户名`（或`@count`）：给出用户的编辑次数；
3. `@usergroup 用户名`（或`@group`）：查看用户权限；
4. `@pageview 条目名`：查看页面浏览量；
5. `@lastedit 用户名或IP`（或`@last`）：查看用户的最后一次编辑；
6. `@admin`：查看30分钟内在维基上面有活动的管理员；
7. `@blocked 用戶名或IP`：查看用户是否遭到了封禁。

注意：目前一次只能查询一个用户/条目。

## 蛋疼功能
1. `!pia`：让机器人打人。
2. `!mua`：让机器人咬某人一口。机器人不咬[巫女](https://zh.moegirl.org/zh-hans/博丽灵梦)、[魔法使](https://zh.moegirl.org/zh-hans/雾雨魔理沙)、[女仆](https://zh.moegirl.org/zh-hans/十六夜咲夜)、[维基娘](https://zh.moegirl.org/zh-hans/维基娘)和[维基百科创始人](https://zh.wikipedia.org/wiki/%E5%90%89%E7%B1%B3%C2%B7%E5%A8%81%E7%88%BE%E6%96%AF)。
3. `!js`、`!eval`：计算器（有bug和漏洞请向[safe-eval](https://github.com/hacksparrow/safe-eval)的作者报告）

# 待加入功能
1. Google
2. 统计话痨
3. `@ip`
4. ……

# 其他
在Tools Lab上应该使用`/shared/bin/node`运行。另外特别感谢Kanashimi在Lab上放了个新版的Node.js。

# 隐私声明
1. 不记录频道聊天日志；
2. 私聊内容会被记录，但是仅用于调试。
