<p align="center">
  <img src="https://img.shields.io/badge/version-2.0.0-blue" alt="version">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="license">
  <img src="https://img.shields.io/badge/platform-Windows-0078D6" alt="platform">
  <img src="https://img.shields.io/badge/electron-33%2B-9FEAF9" alt="electron">
</p>

# Galaxy Bypass Utility / 三星 Galaxy GOS 禁用工具

一个精确的桌面 GUI 工具 (Electron)，用于管理 Samsung Galaxy 的游戏优化服务 (GOS)。

A precision desktop GUI utility (Electron) to take control of your Samsung Galaxy's gaming performance by managing the Game Optimization Service (GOS).

> **一句话 / In a nutshell：** 连接手机，点击按钮，关闭 GOS 以获得更高的游戏帧率 — 所有操作均可逆。Connect your phone, click a button, disable GOS for higher gaming framerates — everything is fully reversible.

---

## 📑 目录 / Table of Contents

- [功能 / Features](#-功能--features)
- [截图 / Screenshot](#-截图--screenshot)
- [什么是 GOS？/ What is GOS?](#-什么是-gos-what-is-gos)
- [环境要求 / Prerequisites](#-环境要求--prerequisites)
- [安装 / Setup](#-安装--setup)
- [使用方法 / Usage](#-使用方法--usage)
- [它做了什么 / What The Tool Does](#-它做了什么-what-the-tool-does)
- [项目结构 / Repository Structure](#-项目结构--repository-structure)
- [兼容性 / Compatibility](#-兼容性--compatibility)
- [⚠️ 注意事项 / Important Notes](#️-注意事项--important-notes)
- [构建 / Build](#-构建--build)
- [故障排除 / Troubleshooting](#-故障排除--troubleshooting)
- [恢复变更 / Reverting Changes](#-恢复变更--reverting-changes)
- [免责声明 / Disclaimer](#-免责声明--disclaimer)
- [License](#license)

---

## ✨ 功能 / Features

- **禁用 GOS 和游戏工具 / Disable GOS & Game Tools** — 释放最大游戏性能 / Unleash maximum gaming performance
- **恢复 GOS 和游戏工具 / Restore GOS & Game Tools** — 恢复至出厂设置 / Return to factory settings
- **自动设备检测 / Auto device detection** — 设备断开时自动轮询 / Polls for your phone when disconnected
- **实时状态栏 / Visual status bar** — 实时显示连接状态（连接中/已连接/未授权/离线）/ Shows connection state in real-time
- **终端日志控制台 / Log console** — 完整的 ADB 命令输出 / Full terminal-style output of all ADB commands
- **内置 ADB / Built-in ADB** — 无需单独安装 Android SDK / No separate Android SDK installation needed
- **操作完全可逆 / Fully reversible** — 所有更改均可一键恢复 / All changes can be reverted with one click

## 📸 截图 / Screenshot

<!-- 请在此处添加截图 / Add your screenshot here -->
<!-- ![screenshot](screenshot.png) -->

## 🤔 什么是 GOS？/ What is GOS?

**GOS (Game Optimization Service)** 是 Samsung 内置的服务，用于在游戏时平衡性能与温度。它有时会限制 (降频) CPU/GPU 以防止过热，但高级用户可能希望绕过它以获得更高的帧率。

**GOS (Game Optimization Service)** is a built-in Samsung service that balances performance and temperature during gaming. It can sometimes limit (throttle) the CPU/GPU to prevent overheating, which power users may want to bypass for higher framerates.

---

## ✅ 环境要求 / Prerequisites

| 要求 / Requirement | 说明 / Description |
|---|---|
| **Node.js & npm** | 运行 Electron 应用所需 / Required to run the Electron app |
| **ADB Platform Tools** | ✅ 已内置！无需单独下载 / INCLUDED! No separate download needed |
| **📱 Samsung Galaxy 设备** | 适用于现代三星手机 / Designed for modern Samsung phones |
| **🔌 USB 数据线** | 用于连接手机和电脑 / To connect your phone to your PC |

## 📦 安装 / Setup

1. **下载并解压 / Download & Extract**
   - 从 GitHub Releases 下载最新版本
   - 解压所有文件到任意文件夹
   - **ADB 已内置** — 无需额外配置

   ```bash
   # Clone or download from GitHub
   ```

2. **安装依赖 / Install Dependencies**

   ```bash
   npm install
   ```

3. **开启手机的 USB 调试 / Enable USB Debugging on Your Phone**
   - 进入 **设置** > **关于手机** > **软件信息**
   - 连续点击 **版本号 (Build number)** 7 次以解锁开发者选项
   - 返回设置主菜单，进入 **开发者选项**
   - 向下滚动，打开 **USB 调试**

4. **授权你的电脑 / Authorize Your PC**
   - 用 USB 数据线连接手机到电脑
   - 手机上会弹出 "允许 USB 调试" 提示
   - 勾选 "始终允许使用这台计算机" 并点击 **允许**

## 🚀 使用方法 / Usage

**即插即用！/ Plug-and-play!**

```bash
npm start
# 或者 / or
npx electron .
```

启动后：
1. 应用自动启动 ADB 服务并扫描设备
2. 用 USB 连接你的 Samsung 设备（确保已开启 USB 调试）
3. 状态栏显示实时连接状态
4. 点击 **"Disable GOS & Game Tools"** 禁用 GOS，或点击 **"Restore GOS & Game Tools"** 恢复

After launch:
1. The app automatically starts the ADB server and scans for devices
2. Connect your Samsung device via USB with USB Debugging enabled
3. The status bar shows real-time connection state
4. Click **"Disable GOS & Game Tools"** to disable, or **"Restore GOS & Game Tools"** to restore

### ⌨️ 键盘快捷键 / Keyboard Shortcuts

| 快捷键 | 操作 / Action |
|---|---|
| `Ctrl + L` | 清空日志 / Clear log console |
| `Esc` | 取消操作 / Cancel operation |

## 📋 它做了什么 / What The Tool Does

### 禁用模式 / Disable Mode
```bash
adb shell pm disable-user com.samsung.android.game.gametools   # Game Tools
adb shell pm disable-user com.samsung.android.game.gamehome     # Game Launcher
adb shell pm disable-user com.samsung.android.game.gos          # Game Optimization Service
```

### 恢复模式 / Restore Mode
```bash
adb shell pm enable com.samsung.android.game.gos                # Game Optimization Service
adb shell pm enable com.samsung.android.game.gamehome           # Game Launcher
adb shell pm enable com.samsung.android.game.gametools          # Game Tools
```

> 使用 `pm disable-user` 而非 `pm disable`，无需 root 权限，仅对当前用户生效。
> Uses `pm disable-user` (not `pm disable`) — no root required, user-level only.

## 📁 项目结构 / Repository Structure

```
galaxy-bypass-utility/
├── main.js              # Electron 主进程 / Main process
├── preload.js           # 预加载脚本 (IPC 桥接) / Preload script (IPC bridge)
├── renderer/
│   ├── index.html       # 界面布局 / UI layout
│   ├── app.js           # 前端逻辑 / Frontend logic
│   └── style.css        # 样式表 / Stylesheet
├── package.json         # 项目清单 / Project manifest
├── README.md            # 本文件 / This file
├── LICENSE              # MIT 许可证 / MIT License
├── DESIGN.md            # 设计规范 / Design specification
├── PRODUCT.md           # 产品愿景 / Product vision
├── ADB_SETUP.md         # ADB 配置说明（面向开发者）/ ADB setup for developers
└── adb/                 # ADB 平台工具 (已内置) / ADB Platform Tools (bundled)
    ├── adb.exe
    ├── AdbWinApi.dll
    ├── AdbWinUsbApi.dll
    └── fastboot.exe
```

## 📱 兼容性 / Compatibility

适用于支持以下功能的现代 Samsung Galaxy 设备：
- Game Optimization Service (GOS)
- ADB 连接 / ADB connectivity

Designed for modern Samsung Galaxy devices that support:
- Game Optimization Service (GOS)
- ADB connectivity

## ⚠️ 注意事项 / Important Notes

⚠️ **温度警告 / Temperature Warning**: 禁用 GOS 可能导致高强度游戏时设备温度升高。请自行监控设备温度，酌情使用。Disabling GOS may lead to higher device temperatures during intensive gaming sessions. Monitor your device's temperature and use at your own discretion.

🎮 **游戏性能 / Gaming Performance**: 禁用 GOS 通常会带来更高的帧率，但设备过热时可能导致系统级温控降频。Disabling GOS typically results in higher frame rates but may cause thermal throttling if the device gets too hot.

## 🔧 构建 / Build

```bash
npm run build
```

使用 `electron-builder` 打包为 Windows 便携版 `.exe`，输出至 `dist/` 目录。
Builds with `electron-builder` into a portable Windows `.exe` in the `dist/` folder.

## 🔍 故障排除 / Troubleshooting

| 问题 / Issue | 解决方案 / Solution |
|---|---|
| "ADB files not found" | 确保解压了所有文件，包括 `adb` 文件夹 / Make sure you extracted all files including the `adb` folder |
| "device unauthorized" | 查看手机上是否弹出 USB 调试授权提示 / Check your phone for the USB debugging authorization prompt |
| "no devices found" | 确保 USB 调试已开启且设备连接正常 / Ensure USB debugging is enabled and the device is properly connected |
| 脚本无法运行 / Scripts don't work | 尝试以管理员身份运行，或更换 USB 数据线 / Try running as Administrator or check your USB cable |
| 连接超时 / Connection timeout | 更换 USB 端口或数据线 / Try a different USB port or cable |

## 🔄 恢复变更 / Reverting Changes

你可以随时恢复默认设置：
- 运行工具，点击 **"Restore GOS & Game Tools"**
- 或通过手机上的 Game Launcher 设置手动恢复

You can always revert to default settings by:
- Running the tool again and clicking **"Restore GOS & Game Tools"**
- Or manually through your device's Game Launcher settings

## ⚖️ 免责声明 / Disclaimer

Galaxy Bypass Utility 使用 Android 官方开发者工具 (ADB) 更改系统设置。相关命令安全且可逆，但请谨慎操作。本工具作者不对使用过程中产生的任何问题负责。

Galaxy Bypass Utility uses Android's official developer tools (ADB) to change system settings. While the commands are safe and reversible, proceed with caution. The creator of this utility is not responsible for any issues that may arise from its use.

## License

MIT — 详见 [LICENSE](./LICENSE) 文件。See the [LICENSE](./LICENSE) file for details.