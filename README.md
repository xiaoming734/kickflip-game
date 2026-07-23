# 🛹 From KickFlip, To WeFlip — 解密手账

一个以 **KickFlip (킥플립)** 为主题的温馨向网页解密游戏。

## 项目结构

```
├── index.html              # 主页面 — 手账关卡选择
├── css/
│   └── style.css           # 全局样式（INAPSQUARE 线稿 + 手账风格）
├── js/
│   └── main.js             # 游戏状态管理 & 关卡系统
├── levels/
│   ├── level1/             # 第1关 · Kyehoon · Mama Said ✅ 已完成
│   │   ├── index.html
│   │   ├── css/style.css
│   │   └── js/script.js
│   ├── level2/             # 第2关 · Donghwa · Warriors 🚧
│   ├── level3/             # 第3关 · Juwang · FREEZE 🚧
│   ├── level4/             # 第4关 · Minje · My First Love Song 🚧
│   ├── level5/             # 第5关 · Keiju · Eye-Poppin' 🚧
│   ├── level6/             # 第6关 · Donghyeon · See You on Tomorrow 🚧
│   └── hidden/             # 隐藏关卡 · Amaru · Secret Nightmare 🚧
└── assets/
    ├── images/
    └── audio/
```

## 关卡设计

| 关卡 | 成员 | 主题曲 | 专辑 | 谜题概念 |
|------|------|--------|------|----------|
| 1 | Kyehoon (계훈) 🦊 | Mama Said | Flip it, Kick it! | 妈妈的来信 → 出道日密码 |
| 2 | Donghwa (동화) 🐶 | Warriors | Flip it, Kick it! | 舞蹈路径解谜 |
| 3 | Juwang (주왕) 🐰 | FREEZE | Kick Out, Flip Now! | 冰冻字母 → 融化谜题 |
| 4 | Minje (민제) 🐱 | My First Love Song | My First Flip | 音符情书 → 音乐盒谜题 |
| 5 | Keiju (케이주) 🐻 | Eye-Poppin' | My First Kick | 视觉错觉解谜 |
| 6 | Donghyeon (동현) 🐣 | See You on Tomorrow | Flip it, Kick it! | 时间回溯 → 最终拼图 |
| 🔒 | Amaru (아마루) 🐨 | Secret Nightmare | My First Flip | 隐藏信息 |

## 技术栈

- 纯前端：HTML / CSS / JavaScript
- 无需构建工具，直接在浏览器中打开
- 使用 LocalStorage 保存游戏进度
- Google Fonts：Caveat（英文手写）、Gaegu（韩文手写）、Noto Sans SC/KR（中日韩正文）

## 使用方法

1. 直接在浏览器中打开 `index.html`
2. 或用本地服务器：`npx serve .` 或 `python -m http.server`

## 设计风格

参考 KickFlip 专辑设计：
- **INAPSQUARE** 的黑白线条涂鸦插画
- 手账/日记本的温暖纸质感
- 贴纸、胶带、拍立得元素
- 暖橘 (#FF6B35) + 奶油白 + 淡蓝配色
