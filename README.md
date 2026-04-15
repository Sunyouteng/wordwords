# 单词背背 - 背单词小程序

一款基于艾宾浩斯记忆曲线的微信背单词小程序。

## 功能特点

### 学生模式
- **单词书选择**：支持雅思核心词汇（3427词）
- **艾宾浩斯复习**：根据记忆曲线智能安排复习时间
- **学习统计**：连续学习天数、已背词汇、总进度
- **收藏功能**：收藏不熟悉的单词便于复习
- **学习日历**：查看每月学习打卡记录

### 家长模式
- **添加孩子**：输入手机号绑定孩子账号
- **查看进度**：实时查看孩子的学习数据
- **学习统计**：今日学习时长、已学词汇、连续天数

## 技术架构

### 前端
- 微信小程序原生开发（WXML + WXSS + JavaScript）
- 本地存储（wx.setStorageSync）
- 云开发（云函数 + 云数据库）

### 云函数
- `login` - 用户登录，获取 openid
- `bindChild` - 家长绑定孩子
- `getMyChildren` - 获取孩子列表
- `getRanking` - 获取学习排名

### 艾宾浩斯算法
复习间隔表：`[1, 2, 4, 7, 14, 30]` 天

| 反馈 | 行为 |
|------|------|
| 太熟了 | 等级+1，间隔延长 |
| 不确定 | 保持当前等级 |
| 不认识 | 等级重置为0，1天后复习 |

## 页面结构

```
pages/
├── role-select/    # 角色选择页
├── index/         # 首页（学生）
├── my/           # 我的页面
├── rank/         # 排名页
├── calendar/     # 学习日历
├── parent/       # 家长页
├── bind-child/   # 绑定孩子页
└── child-detail/ # 孩子详情页
```

## 本地存储键

| 键名 | 说明 |
|------|------|
| `hasPlan` | 是否已完成首次设置 |
| `selectedWordbookType` | 单词书类型 |
| `selectedDays` | 计划完成天数 |
| `learningPlan` | 每日计划 |
| `todayStats` | 今日进度 |
| `totalLearned` | 累计已学词汇 |
| `streakDays` | 连续学习天数 |
| `favorites` | 收藏列表 |
| `reviewQueue` | 复习队列 |

## 开发说明

### 环境要求
- 微信开发者工具
- 微信云开发环境

### 云函数部署
```bash
# 部署单个云函数
右键 cloudfunctions/<function-name> → 上传并部署：云端安装依赖
```

### 项目结构
```
word-bank-miniprogram/
├── app.js              # 应用入口
├── app.json            # 应用配置
├── app.wxss            # 全局样式
├── pages/              # 页面
├── utils/              # 工具函数
│   ├── data/           # 词汇数据
│   └── spaced-repetition.js  # 艾宾浩斯算法
└── cloudfunctions/     # 云函数
```

## License

MIT
