# TvPlayer

一个专为 Tizen 智能电视开发的 IPTV 播放器，支持 M3U 播放列表和 EPG 节目单，提供流畅的换台体验和优雅的界面设计。

## 主要特点

### 🎬 双播放器支持
- **AVPlay 播放器**：三星 Tizen 原生播放器，兼容性好，支持多种格式
- **MPEGTS 播放器**：基于 mpegts.js，加载速度快，适合 TS 流直播

### 📺 节目单功能
- 支持 EPG 节目单显示，自动展示上一个、当前和下一个节目
- 高亮当前播放节目，白色背景清晰醒目

### ⚙️ 自定义配置
- 自定义 M3U 播放列表地址
- 自定义 EPG 节目单地址（支持 XML 和 XML.GZ 格式）
- 播放器类型切换（AVPlay / MPEGTS）

### 🚀 流畅体验
- 快速换台，频道切换无卡顿
- 分组浏览，支持按分组查看频道
- 键盘/遥控器全功能支持
- 优雅的界面动画和过渡效果

## 安装方法

### 方法 1：Tizen Studio 安装
1. 克隆或下载本项目
2. 使用 Tizen Studio 打开项目
3. 连接电视或模拟器
4. 构建并运行项目

### 方法 2：直接安装（已启用开发者模式）
1. 将项目文件打包为 `.wgt` 文件
2. 通过 SDB 或 Tizen 设备管理器安装

## 使用方法

### 基本操作
| 按键 | 功能 |
|------|------|
| 上下键 | 切换频道 |
| 左右键 | 打开配置页面 |
| 确认键 | 打开播放列表 / 确认选择 |
| 返回键 | 返回上一级 / 退出应用 |

### 配置说明
1. 按 **左键** 或 **右键** 打开配置页面
2. 设置 M3U 播放列表地址（支持网络地址）
3. 选择播放器类型（AVPlay 或 MPEGTS）
4. 可选：配置 EPG 节目单地址
5. 保存配置后自动重新加载

### 播放列表浏览
1. 按 **确认键** 打开播放列表
2. 使用 **上下键** 浏览分组/频道/节目单
3. 按 **确认键** 进入下一级或播放频道
4. 按 **返回键** 返回上一级

## 文件结构

```
TvPlayer/
├── css/
│   └── style.css          # 样式文件
├── js/
│   ├── main.js            # 主入口，键盘事件处理
│   ├── player.js          # 播放器模块（AVPlay/MPEGTS）
│   ├── playlist.js        # 播放列表模块
│   ├── ui.js              # UI 显示模块
│   ├── epg.js             # EPG 节目单模块
│   ├── config.js          # 配置管理模块
│   └── lib/               # 第三方库
│       ├── pako.min.js    # Gzip 解压库
├── index.html             # 主页面
├── config.xml             # Tizen 配置文件
└── README.md              # 本文件
```

## 技术栈

- **前端**：原生 JavaScript、CSS3
- **播放器**：AVPlay API、mpegts.js
- **EPG 解析**：XML 解析、Gzip 解压
- **平台**：Samsung Tizen OS

## 兼容性

- Samsung Tizen 智能电视（Tizen 4.0 及以上）
- 支持 M3U/M3U8 播放列表格式
- 支持 XMLTV 格式 EPG（.xml 和 .xml.gz）

## 许可证

MIT License

## 致谢

- [mpegts.js](https://github.com/xqq/mpegts.js) - 优秀的 MPEG-TS 播放器
- [pako](https://github.com/nodeca/pako) - 高性能的 JavaScript 压缩/解压库

---

**注意**：本项目仅供学习和个人使用，请遵守当地法律法规。
