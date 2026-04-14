# 家庭健康管理应用

一款面向家庭的健康管理 Web 应用，帮助记录家庭成员的基础信息、每日饮食，并提供个性化运动建议。

## 功能特性

- **家庭成员管理**：添加、编辑、删除家庭成员，记录基本信息（姓名、性别、生日、身高、体重、活动水平、健康状况）
- **饮食记录**：按日期和餐次记录每日饮食，支持拍照识别食物热量，自动计算营养素
- **营养分析**：可视化展示每日热量摄入与目标对比，营养素（蛋白质/碳水/脂肪）分布图
- **运动建议**：根据个人年龄、BMI、活动水平和健康状况，生成个性化运动推荐
- **健康仪表盘**：首页概览所有家庭成员的健康状态和今日饮食进度

## 技术栈

- **前端**：Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **图表**：Recharts
- **图标**：Lucide React
- **数据库**：SQLite (better-sqlite3)
- **日期处理**：date-fns

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

打开浏览器访问 [http://localhost:3000](http://localhost:3000)

## 项目结构

```
src/
├── app/
│   ├── api/                    # API 路由
│   │   ├── members/            # 成员 CRUD
│   │   ├── diet-records/       # 饮食记录 CRUD + 食物识别
│   │   └── exercise-recommendations/  # 运动建议
│   ├── members/                # 成员管理页面
│   ├── diet/                   # 饮食记录页面
│   ├── exercise/               # 运动建议页面
│   ├── layout.tsx              # 全局布局
│   └── page.tsx                # 首页仪表盘
├── components/                 # UI 组件
│   ├── Sidebar.tsx             # 侧边栏导航
│   ├── MemberCard.tsx          # 成员卡片
│   ├── MemberForm.tsx          # 成员表单
│   ├── DietRecordForm.tsx      # 饮食记录表单
│   └── NutritionChart.tsx      # 营养图表
├── lib/
│   ├── db.ts                   # 数据库初始化
│   ├── types.ts                # TypeScript 类型
│   └── nutrition.ts            # 营养计算与运动建议逻辑
data/                           # SQLite 数据库文件（自动生成）
```
