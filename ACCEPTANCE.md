# 大学生篇 · 六站验收

## 验收目标

保留原来的上海虹桥入口，再加五座可独立通关的车站。每站至少有一个改变行程、等待时间或操作的关键选择。两档难度均能从挤出车门玩到刷证检票，停检会失败，走错有办法回来，重试不继承上一局的位置或按键。

| 站点 | 关键验收动作 | 普通赶上次数 | 压线赶上次数 |
| --- | --- | --- | --- |
| 上海虹桥 | 出站看牌，穿过拥挤长廊，到正确闸机刷证 | 49/50 | 14/50 |
| 北京南 | 选进站口，比较三队行李和速度。刷证后连续按住放包，再到传送带末端取包 | 50/50 | 45/50 |
| 广州南 | 中央近路要上楼，外围连桥更远、行人更少并跳过换层 | 49/50 | 19/50 |
| 杭州东 | 第一次选出发方向，取包后按票尾字母选连廊。选错要穿过折返通道重新选 | 50/50 | 45/50 |
| 武汉 | 认出发层，比较扶梯、楼梯和直梯。抵达平台后还要确认楼层 | 49/50 | 17/50 |
| 郑州东 | 先按号码范围选区，再核对完整票号。错区或跑错闸机要重新看手机 | 50/50 | 46/50 |

表中数字来自 600 次自动路线模拟。每站每档使用 50 个固定种子，在本地 7、10、12、16、19 点各跑 10 次。脚本读取队列耗时并自动选路，在广州南、武汉走中间楼梯。600 次均在边界内结束，普通赶上 297/300，压线赶上 186/300。数字用于比较路线，不能预测真人通关率。

## 复测

游戏仍是纯静态站点，无需安装运行依赖。测试使用 Node 24，触控脚本额外使用原生 Canvas。

```sh
node --test tests/*.test.cjs
PRO=1 COUNT=50 node tests/survey.cjs
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
node tests/playthrough.cjs
WRONG=all WRONGLANE=1 DELAYLOOKUP=1 TRAYINTERRUPT=1 MODES=normal LIFT=1 node tests/playthrough.cjs
MENU=1 SERIES=1 MODES=normal SIZES=320x568 node tests/playthrough.cjs
SIZES=320x568 CITY=guangzhou,wuhan LEFT=1 MODES=normal node tests/playthrough.cjs
```

- 自动回归通过 191 项。涵盖读票、站内碰撞、重开、托盘松手重置和各站分支。
- 触控模拟通过 24 次常规通关、12 次替代路线或出错纠正、6 次连续存档以及 2 次左侧扶梯通关。常规和替代路线使用 320×568 与 390×926 两种视口，固定种子 500。每次通关后再验证超时失败、重来和暂停重开。
- 脚本向实际输入处理函数派发触摸事件，采样渲染游戏画布，核对按键边界、母亲来电、查票、切后台保留人群、通关与重试。没有真机浏览器的排版、触控延迟和主观紧张感数据。
- `dist/stations.png` 展示模拟试玩中截取的六个游戏画面。站内路径、车票和时刻均为游戏设定。通关记录及各站各难度的最佳成绩保存在本机浏览器。

# 打工人篇 · 六站验收

## 目标与入口

六站、两档都能从家里的玄关玩到检票口。在两种手机尺寸上，每个组合都必须完成一次实际输入通关、一次超时失败和两次重开。关卡保留大学生篇的车站差异。打工人需要应对返工前的取舍、工作群、两件行李和箱轮卡缝。选错路能回来，接完电话不能代刷，松手或切后台不能代替玩家完成长按。

- 在选站页切换角色。用 `?role=worker` 直接选打工人，用 `?role=worker&station=shanghai&start=metro` 从上海虹桥的收拾行李开始。原直达地铁、长廊、扶梯和俯视角入口继续提供大学生版本。
- 为方便私人试玩，六站和两档直接开放。角色各自保存已赶上的车站，最快检票记录按角色、车站、难度分开。带特产成功检票，选站页会多一个礼物章。清空本地浏览器数据会清除这些记录。
- 原画面、交互和文案的代码在 `dist`。打工人状态在 `work.js`，人物和箱轮画面在 `worker-view.js`，家门口在 `home.js`。角色复用同一套车站、人流、检票和时钟。静态文件可直接托管。

## 试玩要点

1. 妈妈递特产。带上后负重从 35 到 50，转弯、上楼和恢复冲刺都更费力。临走再吃两口花 20 秒车站时间，换 10 点安检后长廊专用储备。收拾行李期间不会随阅读时间扣时。
2. 老板催确认到岗。出门前回复耗 20 秒车站时间，可以预判快队。也能趁排队再回。没回时第一次刷码会来电，处理完要重新刷码。手机里的消息、电话和广告全是游戏模拟。
3. 后面要确认名单、发新版表格。可约好上车办、当场办或先不回。回复时人停下来，队伍和时钟照常走。两件都办好能免去长廊那通催问，积压的消息会延长解释时间。挂断会影响认路提示。
4. 安检先点电脑包再取箱子。带特产又发生过碰撞，袋子会松。长按取箱处约 0.84 秒扎紧，或轻点拎走，手里多一件时转向更慢。按键 E 也能区分轻按和长按。
5. 看到地缝，滑向蓝轨上的绿标让两只箱轮对准绿板，或提早松开冲刺减速。卡住就从箱子往上提，长按箱子或按住 E 也行。松手、取消、暂停都要释放操作。
6. 时间按现实 1 秒对应站内 10 秒推进，刷证成功即锁定成绩。路上看表需要掏手机。每天不同本机时段保留早间单出口、进货、午间问路、保洁湿地、晚高峰五种变化。

## 对照试跑

| 站点 | 妈妈的特产 | 普通赶上次数 | 压线赶上次数 |
| --- | --- | --- | --- |
| 上海虹桥 | 桂花糕 | 47/50 | 22/50 |
| 北京南 | 枣糕 | 50/50 | 39/50 |
| 广州南 | 腊肠 | 49/50 | 33/50 |
| 杭州东 | 龙井茶 | 50/50 | 38/50 |
| 武汉 | 藕夹 | 49/50 | 35/50 |
| 郑州东 | 枣馍 | 50/50 | 37/50 |

同一组 50 个种子，每站每档在五个时段各跑 10 次。脚本带特产、不再吃饭、提前回老板，路上选「上车办」。操作间隔 16 个模拟帧，关键操作预留 0.48 秒反应时间。普通赶上 295/300，压线 204/300。脚本会直接读取队伍速度和正确路线，结果仅用于比较设定，不能推算真实玩家的通关率。

## 复测方法

```sh
node --test tests/*.test.cjs
WORKER=1 PACK=101 PRO=1 COUNT=50 OFFSET=250 DELAY=.48 STEP=16 node tests/survey.cjs
WORKER=1 BACKGROUND=1 node tests/playthrough.cjs
WORKER=1 WRONG=all WRONGLANE=1 DELAYLOOKUP=1 TRAYINTERRUPT=1 MODES=normal LIFT=1 node tests/playthrough.cjs
WORKER=1 PACK=110 JAM=1 REPLY=later SWIPE=1 PAUSECALL=1 MODES=normal node tests/playthrough.cjs
WORKER=1 TIE=1 JAM=1 MODES=normal node tests/playthrough.cjs
WORKER=1 MENU=1 SERIES=1 REPLY=now PACK=111 MODES=normal SIZES=320x568 node tests/playthrough.cjs
WORKER=1 EARLY=1 PACK=000 REPLY=now MODES=normal SIZES=320x568 node tests/playthrough.cjs
WORKER=1 JAM=1 PACK=000 DECLINE=1 IGNORE=1 MODES=normal SIZES=320x568 node tests/playthrough.cjs
WORKER=1 LEFT=1 CITY=guangzhou,wuhan MODES=normal SIZES=320x568 node tests/playthrough.cjs
WORKER=1 SLOW=1 CITY=beijing MODES=normal SIZES=320x568 node tests/playthrough.cjs
WORKER=1 PACK=110 TIE=1 JAM=1 PAUSECALL=1 DRAW=all SIZES=375x812 STEP=80 MODES=normal node tests/playthrough.cjs
```

- `PACK` 三位分别表示带特产、吃两口、提前回复。1 表示接受，0 表示略过。固定时段补测使用上面正常操作的脚本，加 `SIZES=320x568 MODES=normal`，依次指定 `HOUR=7 PACK=010`、`HOUR=10 PACK=111`、`HOUR=16 PACK=011`、`HOUR=19 PACK=111`。
- 回归合计 217 项。触控模拟打工人 111 次，含 24 次常规、12 次替代路线、24 次长按或上提、18 次消息和存档分支、3 次扶梯和慢队、24 次时段补测、6 次逐帧绘制。大学生另跑 44 次。
- 触控模拟通过游戏实际事件处理器、固定步长物理运算及本地 Canvas 绘制完成。没有测量真机输入延迟、浏览器排版和玩家主观紧张程度。站点布局和时刻均为游戏设定。
- `dist/worker.png` 展示六站关键帧与两幅剧情画面。用 `IMAGES=1` 输出 320 像素宽普通模式的六站记录，另在 `jam/` 用 `TIE=1 JAM=1` 输出广州南记录，在两者的共同上级目录运行 `tests/worker-sheet.cjs` 可重建。
