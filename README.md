# 我一定会赶上这趟车

[手机试玩](https://logic-syd.github.io/catchThatTrain-/) · [各站玩法和验收记录](ACCEPTANCE.md) · [原版 1.0](https://github.com/Logic-syd/catchThatTrain-/tree/1.0)

在春运人潮里赶上高铁。按住蓝色滑轨前进，左右滑动转向，配合黄色按钮冲刺。打开手机查时间和检票口，给最后的长廊留点体力。

像素版从 V50 并入 `main`，包含大学生、打工人、游客三种角色。上海虹桥、北京南、广州南、杭州东、武汉、郑州东各有普通和压线两档难度。通关记录和照片保存在当前浏览器里。

## 开发和验证

`dist/` 直接存放游戏源码和素材。修改这些文件即可，不要清空该目录或在这里运行旧版的 Vite 构建。

在仓库根目录运行以下命令。开发服务器使用 Python 3，验证脚本使用 Node.js 20 或更高版本。

```sh
npm ci
npm test
npm run build
npm run dev
```

打开 [localhost:5173](http://127.0.0.1:5173/)。要单独检查打工人安检，可打开[虹桥试喝场景](http://127.0.0.1:5173/?start=coffee&station=shanghai)。

`npm test` 执行单元测试，`npm run build` 检查入口、静态资源和脚本语法。推送到 `main` 后，GitHub Actions 会执行这些检查并将 `dist/` 的内容部署至 Pages。

如需模拟手机触控，另行安装绘图依赖。下面的命令从首页进入打工人篇，跑完六站两档难度。

```sh
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
WORKER=1 FRONT=1 MODES=normal,tight SIZES=390x844 node tests/playthrough.cjs
```

## 代码入口

| 位置 | 内容 |
| --- | --- |
| `dist/index.html`、`dist/input.js` | 首页、触控、手机、成绩存档 |
| `dist/game.js`、`dist/route.js` | 车站、时钟、路线、人群和碰撞 |
| `dist/work.js`、`dist/tourist.js` | 打工人和游客的专属玩法 |
| `dist/render.js`、`dist/*-view.js` | 像素场景、人物和跟随视角 |
| `tests/` | 单元测试、通关模拟和演示录制 |

## 历史版本

[原版 1.0 的说明和代码](https://github.com/Logic-syd/catchThatTrain-/blob/1.0/README.md)保留了 React 版及当时的功能。[设计文档](docs/design/README.md)包含历史规则与数值，像素版的历次调整见 [ACCEPTANCE.md](ACCEPTANCE.md) 末尾。

要在单独的目录查看原版，可执行 `git worktree add --detach ../catch-that-train-1.0 refs/tags/1.0`。
