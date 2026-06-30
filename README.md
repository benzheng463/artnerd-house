# 🇩🇪 德语词典桌面启动器

一个轻量级的德语词典检索工具，支持快速查询多个德译中词典。

## ✨ 功能特性

- **全局快捷键** - `Ctrl+Shift+D` 随时呼出
- **多词典集成** - LEO、dict.cc、德语助手、有道、Google翻译
- **一键查询** - 单个词典或全部词典同时查询
- **历史记录** - 自动保存查询历史
- **剪贴板检测** - 呼出时自动检测剪贴板中的德语单词
- **现代化UI** - 毛玻璃效果、流畅动画

## 🚀 快速开始

### 安装依赖

```bash
cd german-dict-launcher
npm install
```

### 运行应用

```bash
npm start
```

## ⌨️ 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+Shift+D` | 呼出/隐藏窗口 |
| `Enter` | 查询当前输入 |
| `Esc` | 隐藏窗口 |

## 📚 集成词典

| 词典 | 说明 |
|------|------|
| LEO | 德语学习者首选，释义详细 |
| dict.cc | 社区驱动，词汇量大 |
| 德语助手 | 中国开发者制作，中文友好 |
| 有道词典 | 国内主流词典 |
| Google翻译 | 机器翻译，适合长句 |

## 📁 项目结构

```
german-dict-launcher/
├── main.js          # Electron 主进程
├── index.html       # 界面结构
├── styles.css       # 样式文件
├── renderer.js      # 渲染进程逻辑
├── package.json     # 项目配置
└── README.md        # 说明文档
```

## 🔧 自定义配置

### 修改快捷键

在 `main.js` 中修改：

```javascript
globalShortcut.register('CommandOrControl+Shift+D', () => {
  // ...
});
```

### 添加新词典

在 `main.js` 的 `DICTIONARY_SOURCES` 中添加：

```javascript
newDict: {
  name: '新词典',
  url: (word) => `https://example.com/search?q=${encodeURIComponent(word)}`,
  icon: '📘'
}
```

## 📦 打包发布

### 安装打包工具

```bash
npm install electron-builder --save-dev
```

### 打包命令

```bash
# Windows
npx electron-builder --win

# macOS
npx electron-builder --mac

# Linux
npx electron-builder --linux
```

## 🐛 常见问题

### 快捷键不生效

- 检查是否有其他应用占用了相同快捷键
- 以管理员权限运行可能需要

### 窗口不显示

- 检查任务栏是否有图标
- 尝试再次按 `Ctrl+Shift+D`

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**享受德语学习！** 🇩🇪📚
注意！本小品软件是为方便德语查阅的使用者准备！非商用/禁止用于商用，如遇版权纠纷与本帖无责！
Attention! This software is intended for users who need to look up German text!
It is for non-commercial use only and commercial use is prohibited.
This post is not responsible for any copyright disputes arising from its use.
