# Galaxy View（星系视图）

Obsidian 的电影感 3D 图谱插件——像 NASA [Eyes on Asteroids](https://eyes.nasa.gov/apps/asteroids/#/home) 一样飞行穿越你的笔记库。

[![Obsidian 下载量](https://img.shields.io/badge/dynamic/json?logo=obsidian&color=%237c3aed&label=%E5%95%86%E5%BA%97%E4%B8%8B%E8%BD%BD&query=%24%5B%22galaxy-view%22%5D.downloads&url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json)](https://obsidian.md/plugins?id=galaxy-view)
[![最新版本](https://img.shields.io/github/v/release/Longwind1984/galaxy-view?color=46d4dc)](https://github.com/Longwind1984/galaxy-view/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![在线 3D 体验](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF_3D_%E4%BD%93%E9%AA%8C-%E6%B5%8F%E8%A7%88%E5%99%A8%E7%9B%B4%E8%BE%BE-0ea5e9)](https://ricksi.com/projects/galaxy-view)

> **[打开浏览器直接体验交互式 3D 星系 Demo →](https://ricksi.com/projects/galaxy-view)** · English docs: [README.md](README.md)

<p align="center">
  <img src="docs/assets/hero-galaxy.jpg" alt="Galaxy View — 哈勃深空 3D 知识星系" width="100%" />
</p>

你的笔记变成一座星系：按图谱分组着色的辉光节点、纤细低饱和的轨道连线、缓慢旋转的星空背景，以及滑行而非跳切的镜头。对 PKM 而言，颜值与可玩性本身就是生产力的一部分。

<p align="center">
  <img src="docs/assets/galaxy-preview.gif" alt="Galaxy View 3D 星系环绕预览" width="76%" />
</p>

### 多风格预设与双视觉模式

<p align="center">
  <img src="docs/assets/presets-showcase.jpg" alt="Galaxy View 四种模式展示：哈勃深空银河、极光旋臂、聚焦曲线连线、浅色宣纸水墨" width="100%" />
</p>

## 亮点

- **真实大库满帧流畅**——3,000+ 篇笔记 / 20,000+ 条链接以 60 fps、20 个以内 draw call 渲染；力学模拟跑在 Web Worker，布局期间主线程零卡顿。
- **电影感镜头**——点击节点滑行飞入（偏轴到达并立即环绕，优先扫过邻居密集的一侧）、闲置有机漂移巡航、开场由核心径向绽放的 GPU 创世动画。
- **可玩的星系力学**——斥力、链接距离/强度、中心引力、压扁盘面，以及把点云塑成致密亮核 + 流动旋臂的 `coreGravity` / `spiral` 力；拖动滑杆实时看宇宙重排。
- **曲线连线与四层深空背景**——连线可弯成远离星系核的轨道弧（`0` = 直线）；深空背景拆成星点天幕、主题染色星云天幕、近大远小空间浮星与集群云雾四层，自由叠加。
- **八套风格预设与六组配色主题**——银河、旋臂、轨道、深空场、星云、极简、烟火、超新星；悬停实时预览、点击应用，并支持保存/排序自己的预设。内置六套电影感配色（哈勃深空、霓虹、落日胶片、赛博都市、黑客帝国、极光），或一键导入核心 2D 图谱颜色分组（完整支持带空格引号路径 `path:"..."`、`file:`、`tag:` 与 `-` 取反）。
- **聚焦模式**——选中一篇笔记后调暗其余节点、满饱和点亮其一度/二度关联弧线，并弹出可拖动/收起的毛玻璃卡片（含反链统计、标签、正文摘要与一键打开笔记）。
- **缩放分级节点名（可选）**——在「外观与配色」或设置中开启「缩放标签」后，总览仅显示重要枢纽、拉近镜头逐步浮现更多笔记名；字号按链接数对数分级，针对中文字符做防重叠估算，并在聚焦/Tag Lens 模式下自动避让背景节点。
- **导览模式**——**漫游**一键自动穿行于重要与久未重温的笔记间；**连接两篇**沿最短链接路径飞览任意两篇笔记的关联链路。
- **用点的，不用打字**——「过滤」分区列出顶层文件夹的颜色与笔记数：点一下隐藏、悬停「只看」；横切路径规则（如 `-file:Index`）折叠在下方文本框里按需使用。
- **Tag Lens、标签着色与有界枢纽**——默认关闭零开销；开启「显示标签」后可点前 12 个标签 chip 聚焦星图、按主标签着色，或仅加入最常用的 5–50 个标签枢纽。
- **Markdown 与 Canvas 同图**——`.md` 笔记与 `.canvas` 画布共同入图；画布保留 `file` 卡片连线与打开操作，不把原始 JSON 伪装成正文摘要。
- **深空 / 浅色宣纸水墨双方向**——恒暗深空，或「随主题」自动切换至专门设计的浅色「晨昼制图室」（暖纸底、墨水圆盘、铅笔细线、纸间微尘）。
- **移动端自适应**——手机自动切入移动档（按度数取前 1,500 节点、底部抽屉卡片、触控适配），iOS / Android 同样丝滑。
- **六语界面**——中文 / English / Deutsch / Italiano / Español / Português，自动跟随 Obsidian 语言或面板内即时切换。

## 安装

1. **社区插件商店（推荐）**：打开 Obsidian → **设置 → 第三方插件 → 社区插件市场**，搜索 **`Galaxy View`** 一键免费安装并启用。
2. **通过 BRAT**：在 BRAT 插件中添加 `Longwind1984/galaxy-view`。
3. **手动安装**：从 [最新 Release](https://github.com/Longwind1984/galaxy-view/releases/latest) 下载 `main.js`、`manifest.json`、`styles.css` 放入 `<你的库>/.obsidian/plugins/galaxy-view/`，再在第三方插件中启用。

## 交互与快捷键

点击左侧 ribbon 的**轨道图标**，或通过命令面板运行 **`打开星系视图`**。

| 操作 | 桌面端方式 |
| --- | --- |
| 环绕 / 缩放 | 左键拖拽 / 滚轮 |
| 平移画布 | 右键拖拽，或 `⌘` / `⇧` + 左键拖拽 |
| 第一视角飞行 | `W` `A` `S` `D` · `Q` / `E`（升降）· 按住 `Shift` 3 倍加速 |
| 选中并环绕节点 | 单击节点（双击直接打开笔记） |
| 飞向选中 / 回总览 / 取消选中 | `F` / `R` / `Esc` |
| 重置任意滑杆 | 双击滑杆轨道 |

## 使用说明

### 过滤

「过滤」分区同时承担文件夹配色图例与开关：

- **点击文件夹**＝隐藏该文件夹的笔记与相关连线。
- **悬停 →「只看」**＝仅保留该文件夹；再点还原。
- **「全部显示」**一键恢复所有隐藏目录。
- 未解析链接与孤儿节点开关也收纳在同一分区。

展开 **「＋ 按名字过滤」** 可输入跨目录横切规则（大小写不敏感、不读正文，在大库上即时响应）：

| 查询 | 留下 |
| --- | --- |
| `Index` | 路径或文件名含 "index" 的笔记 |
| `file:Index` | 文件名含 "index" 的笔记 |
| `path:Daily/` | 路径含 "daily/" 的笔记 |
| `-file:Index` | 文件名含 "index" 之外的全部 |
| `"star wars"` | 带空格的短语 |
| `Index -path:Daily` | 两个条件同时满足（多词默认 AND） |

### 标签

在独立「标签」分区开启 **显示标签** 后，会列出按笔记数排序的前 12 个标签 chip：

- **Tag Lens**：单选标签即只保亮匹配笔记与相关连线；再点清除。选中单个节点时临时优先，取消选中后自动恢复 Lens。
- **标签着色**：按每篇笔记的首个标签稳定着色（标签排名变化不导致旧色漂移），无标签笔记保留原文件夹/导入配色。
- **标签枢纽**：仅将最常用的 **5–50** 个标签作为枢纽节点加入图中（默认关闭，无隐藏力学开销）。
- **重置标签**：只恢复标签相关状态，不动过滤、预设与镜头。

### 文件支持

Markdown 笔记直接复用 Obsidian 的已解析链接索引；`.canvas` 画布在打开时解析一次 `file` 卡片链接，后续仅对变更画布做防抖增量重读，不把原始 JSON 当作笔记正文展示。

## 常见问题

- **怎么开启浅色「宣纸水墨」模式？**
  在设置或控制面板中将 **视觉模式** 改为 **随主题**，并把 Obsidian 切换到浅色主题即可。
- **2D 图谱里的分组路径带空格，或者用了 `tag:` 规则，导入后能生效吗？**
  可以。在「外观与配色」点 **导入二维配色**，完整支持带引号含空格路径（如 `path:"Daily Notes"`）、大小写不敏感的 `path:` / `file:`、`tag:#...`（含子标签）及 `-` 取反规则。
- **小笔记库（十几篇笔记）或手机端能流畅用吗？**
  都能用。小库自动按图体尺度缩放星空与浮星；手机端自动启用移动性能档（按度数取前 1,500 节点 + 底部弹层卡片）。

## 隐私

零网络请求、零遥测。插件仅在本地读取你的库链接图谱，以及（可选、只读）核心图谱 `.obsidian/graph.json` 里的颜色分组。

## 开发

```bash
npm install
npm run dev      # watch 构建，输出到 ./dev-vault/.obsidian/plugins/galaxy-view/
npm run build    # 正式构建，产物输出到 ./dist/（main.js + manifest.json + styles.css）
npm run lint     # eslint（含 obsidianmd 社区商店合规检查）
npm run test     # vitest 单元测试
```

## 许可

[MIT](LICENSE)
