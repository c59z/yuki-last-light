# 初雪 · 末班灯火 V5.2

![初雪发动裂隙共鸣](./preview/rift-resonance.webp)

静态第一人称打字游戏。Phaser 3 负责画布与资源，Three.js 绘制 WebGL2，浏览器不支持时使用 2D 场景。无后端、远程素材或遥测。设置保存在本机 yuki.v5，存储被拒绝时只在本次页面生效。没有排行榜。

![旧城区输入单词与数字拦截](./preview/old-town.webp)

## 试玩和开发

请在配有物理键盘的 PC 浏览器中游玩。手机和平板访问时会看到「请使用 PC 端的浏览器进行访问」，不会启动游戏。

- 直接玩请解压 Yuki-V5.2-Play.zip，双击 play.html。全程使用键盘，Enter 开始，Tab 换立绘，F1 设置，F2 静音，F3 低动态，Esc 暂停。更多操作见 V5.2-试玩手册.txt。
- 源码包可直接放在新仓库根目录。开发推荐 Node.js 24。依赖安装需联网，游戏运行无需联网。

```sh
npm ci
node check.mjs
npm run dev
```

构建与离线打包依次执行以下命令。第一步先检查 TypeScript，再用 Vite 的相对路径构建。第二步把游戏模块连同字体、立绘和 CG 一起内嵌到 play.html。大包提示是离线单文件的取舍。网页入口只在桌面端加载游戏模块。离线文件已包含素材，移动端不会执行游戏模块。若以后继续拆包或引入独立资源，需同步调整 offline.mjs。

```sh
npm run build
node offline.mjs
npm run preview
```

## 权利和依赖

游戏项目、角色、立绘及 CG 未向第三方授予开源或再分发许可。以下依赖按原许可使用。

- Phaser 3.90.0、Three.js r180、EventEmitter3 采用 MIT，见 Phaser-LICENSE.md、Three-LICENSE.txt、EventEmitter3-LICENSE.txt。
- [方舟像素字体官方发布](https://github.com/TakWolf/ark-pixel-font/releases/tag/2026.11.10) 的 12px 等宽简体中文 WOFF2 原文件，见 OFL.txt。Lantern Extras 为本项目独立绘制的补字字体，补充帘、廊、警、隙和两个符号。页面不请求远程字体。
- TypeScript、Vite 和类型定义仅用于构建。锁定版本和依赖许可见 package-lock.json。音乐和音效用 Web Audio 在本机合成。

