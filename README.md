# 初雪 · 末班灯火 V5.1

静态第一人称打字游戏。Phaser 3 负责画布与资源，Three.js 绘制 WebGL2，浏览器不支持时使用 2D 场景。无后端、远程素材或遥测。设置保存在本机 yuki.v5，存储被拒绝时只在本次页面生效。没有排行榜。

## 试玩和开发

- 直接玩请解压 Yuki-V5.1-Play.zip，双击 play.html。全程使用键盘，Enter 开始，Tab 换立绘，F1 设置，F2 静音，F3 低动态，Esc 暂停。更多操作见 V5.1-试玩手册.txt。
- 源码包可直接放在新仓库根目录。开发推荐 Node.js 24。依赖安装需联网，游戏运行无需联网。

```sh
npm ci
node check.mjs
npm run dev
```

构建与离线打包依次执行以下命令。第一步先检查 TypeScript，再用 Vite 的相对路径构建。第二步把单个脚本连同字体、立绘和 CG 一起内嵌到 play.html。大包提示是离线单文件的取舍。若以后引入拆包或独立资源，需同步调整 offline.mjs。

```sh
npm run build
node offline.mjs
npm run preview
```

## 自行使用 GitHub Pages

确认愿意让访客下载游戏和素材后再发布。源码包已附 dist。可在本机将 dist **内部**的 index.html 和 assets 整个目录复制到仓库根目录下的 docs/，提交后在 Settings → Pages 选择 Deploy from a branch，指定该分支的 /docs。每次更新重新构建并替换 docs 内容。项目站点入口为 https://用户名.github.io/仓库名/ ，请保留路径末尾的斜杠。不要直接把开发用的根目录 index.html 当静态入口。保留相应许可文件。

## V5.1 规则和维护

- src/main.ts 使用键盘事件。旧城雨点、击破残片和拦截火花使用独立于战斗的表现时钟，换位时继续运动和消散，敌人、来弹、补给、技能计时在移动时暂停。
- src/combat.ts 的 worldScale = 0.20。空格发动裂隙共鸣，演出期间战斗冻结。结束后世界减速 80%，玩家输入仍为原速。9 秒持续和 24 秒冷却同时开始，按实际战斗时间推进，不乘慢速系数。暂停、转场、演出不计。长时间卡帧时单帧最多推进 0.35 秒，以免突然受伤。击杀回复最大生命的 5%，最多 100 HP。首领仅最后一格计击杀，数字拦截不触发回血。
- 每只精英首次正确命中独立抽一次 70% 补给。其他目标在有空位时每个正确字母抽一次 8.5%。check.mjs 在独立 Node 进程做固定种子、概率边界和跨技能结束帧测试，不参与打包。
- src/world.ts 的教堂使用 13 至 48 场景单位的线性雾，五站沿环路推进，重复石饰用实例化几何。src/words.ts 分三级抽词，src/main.ts 的 difficulty 调整连战难度。
- src/portraits 的 pixel / original 分别对应两套透明 PNG，high 为 80 HP 以上（含），mid 为 50–79，low 为 50 以下。召唤文件以 summon- 开头。src/cg 下的 WebP 用于技能及片尾。src/cinema.ts 叠加 Thank you for playing!，结算按 R 回看，Enter 重开，M 返回标题并可用 Tab 切换立绘。

## 权利和依赖

游戏项目、角色、立绘及 CG 未向第三方授予开源或再分发许可。以下依赖按原许可使用。

- Phaser 3.90.0、Three.js r180、EventEmitter3 采用 MIT，见 Phaser-LICENSE.md、Three-LICENSE.txt、EventEmitter3-LICENSE.txt。
- [方舟像素字体官方发布](https://github.com/TakWolf/ark-pixel-font/releases/tag/2026.11.10) 的 12px 等宽简体中文 WOFF2 原文件，见 OFL.txt。Lantern Extras 为本项目独立绘制的补字字体，补充帘、廊、警、隙和两个符号。页面不请求远程字体。
- TypeScript、Vite 和类型定义仅用于构建。锁定版本和依赖许可见 package-lock.json。音乐和音效用 Web Audio 在本机合成。

