# 电子联谱 - Cloudflare Workers + Pages 架构

一款基于 Vue 3 和 AntV G6 开发的现代化、交互式电子族谱应用。使用 Cloudflare Workers + D1 数据库实现全栈解决方案。

## ✨ 功能特性

### 前台展示
- **交互式图谱**: 使用 AntV G6 引擎渲染，支持流畅的平移、缩放、展开/折叠分支，带来极佳的浏览体验。
- **成员搜索**: 内置强大的搜索功能，可以按姓名、字、谥号等快速定位到任何一位家族成员。
- **详细信息展示**: 点击任意成员，即可在弹窗中查看其详细资料，包括生卒年月、配偶信息、个人描述等。
- **响应式设计**: 完美适配桌面和移动设备，在不同尺寸的屏幕上都能获得良好的操作体验。
- **便捷的视图控制**: 提供"重置视图"、"适应画布"和"下载图片"等实用工具，方便用户浏览和保存图谱。
- **强大的分析工具**:
  - **共同先祖查找**: 选择任意两位成员，即可快速找到他们最近的共同祖先。
  - **辈分计算**: 自动计算并显示任意两位成员之间的准确辈分关系。
  - **祖宗十八代**: 一键生成指定成员的"祖宗十八代"列表，清晰展示其直系血亲。

### 后台管理
- 🔐 **安全登录**: HTTP Basic Auth 鉴权
- 📊 **人物管理**: 完整的 CRUD 功能（创建、读取、更新、删除）
- 🔍 **搜索过滤**: 快速查找和定位人物数据
- 💾 **云端存储**: 数据存储在 Cloudflare D1 数据库

## 🛠️ 技术栈

- **前端框架**: [Vue 3](https://vuejs.org/) + [TypeScript](https://www.typescriptlang.org/)
- **UI 组件**: [Shadcn-Vue](https://www.shadcn-vue.com/) + [Tailwind CSS](https://tailwindcss.com/)
- **图可视化**: [AntV G6](https://g6.antv.vision/)
- **路由**: [Vue Router](https://router.vuejs.org/)
- **构建工具**: [Vite](https://vitejs.dev/)
- **后端**: [Cloudflare Workers](https://workers.cloudflare.com/)
- **数据库**: [Cloudflare D1](https://developers.cloudflare.com/d1/) (SQLite)
- **部署**: [Cloudflare Pages](https://pages.cloudflare.com/)
- **包管理器**: [pnpm](https://pnpm.io/)

## 📁 项目结构

```
.
├── src/
│   ├── components/
│   │   ├── Genealogy.vue    # 族谱可视化组件
│   │   ├── Login.vue         # 登录页面
│   │   ├── Admin.vue         # 后台管理页面
│   │   └── ui/               # Shadcn UI 组件
│   ├── router/
│   │   └── index.ts          # 路由配置
│   ├── main.ts               # 应用入口
│   └── App.vue
├── functions/
│   └── [[path]].ts           # Cloudflare Workers API
├── schema.sql                # D1 数据库 Schema
├── import-data.js            # 数据导入脚本
└── wrangler.toml            # Cloudflare 配置
```

## 🚀 本地开发

### 1. 安装依赖

```bash
pnpm install
```

### 2. 创建 D1 数据库

```bash
npx wrangler d1 create genealogy
```

将返回的 `database_id` 更新到 `wrangler.toml` 文件中：

```toml
[[d1_databases]]
binding = "DB"
database_name = "genealogy"
database_id = "你的-database-id"  # 替换为实际的 ID
```

### 3. 初始化数据库

```bash
# 执行 schema
npx wrangler d1 execute genealogy --file=schema.sql --local

# 如果有初始数据，先运行导入脚本生成 SQL
node import-data.js

# 导入数据到 D1
npx wrangler d1 execute genealogy --file=import.sql --local
```

### 4. 本地运行

方式一：使用 Wrangler Pages Dev（推荐）
```bash
# 构建前端
pnpm build

# 启动 Pages 开发服务器
npx wrangler pages dev dist --compatibility-date=2024-01-01 --d1 DB=genealogy
```

方式二：前后端分离开发
```bash
# 终端 1: 启动前端开发服务器
pnpm dev

# 终端 2: 启动 Workers 开发服务器
npx wrangler pages dev dist --compatibility-date=2024-01-01 --d1 DB=genealogy
```

## 📊 数据导入

如果你有树形结构的族谱数据，可以使用数据导入脚本：

### 数据格式

将树形数据保存为 `data.json` 文件，格式如下：

```json
{
  "id": "1",
  "surname": "戴",
  "name": "某某",
  "gender": 1,
  "children": [
    {
      "id": "2",
      "surname": "戴",
      "name": "某某",
      "gender": 1,
      "parent_id": "1",
      "children": []
    }
  ]
}
```

### 导入步骤

1. 将树形数据保存为 `data.json` 文件，放在项目根目录
2. 运行导入脚本：

```bash
node import-data.js
```

3. 这会生成两个文件：
   - `import.sql` - SQL 插入语句
   - `flat-data.json` - 扁平化后的 JSON 数据（用于检查）

4. 导入到 D1 数据库：

```bash
# 本地数据库
npx wrangler d1 execute genealogy --file=import.sql --local

# 生产数据库
npx wrangler d1 execute genealogy --file=import.sql
```

## 🌐 部署到 Cloudflare Pages

### 第一步：推送代码到 GitHub

```bash
git add .
git commit -m "部署到 Cloudflare Pages"
git push origin main
```

### 第二步：在 Cloudflare 连接 GitHub 仓库

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. 进入 **Workers & Pages** → **Create application**
3. 选择 **Pages** → **Connect to Git**
4. 选择 **GitHub**，授权后选择你的仓库
5. 配置构建设置：

| 配置项 | 值 |
|--------|-----|
| Project name | `vue-genealogy` |
| Production branch | `main` |
| Build command | `pnpm install && pnpm build` |
| Build output directory | `dist` |

6. 点击 **Environment variables (advanced)** 添加：
   - `NODE_VERSION` = `20`
   - `PNPM_VERSION` = `10.12.4`

7. 点击 **Save and Deploy**

### 第三步：绑定 D1 数据库

部署完成后：

1. 进入项目 **Settings** → **Functions**
2. 找到 **D1 database bindings**
3. 点击 **Add binding**：
   - Variable name: `DB`
   - D1 database: 选择 `genealogy`（如果没有，先创建：`wrangler d1 create genealogy`）
4. 点击 **Save**

> **注意**：如果你还没有创建 D1 数据库，先运行：
> ```bash
> wrangler d1 create genealogy
> ```
> 记下返回的 `database_id`，在 Cloudflare Dashboard 中选择对应的数据库。

### 第四步：设置环境变量（可选）

如果需要修改管理员密码：

1. 进入项目 **Settings** → **Environment variables**
2. 添加：
   - `ADMIN_USERNAME` = `admin`
   - `ADMIN_PASSWORD` = `your-secure-password`
3. 选择环境：**Production** 和 **Preview**
4. 点击 **Save**

### 第五步：初始化数据库

```bash
# 创建表结构
wrangler d1 execute genealogy --file=schema.sql

# 导入数据
wrangler d1 execute genealogy --file=import.sql
```

### 完成！

现在每次 `git push` 都会自动触发部署。访问你的网站：
```
https://vue-genealogy.pages.dev
```

### 部署优势

- ✅ **自动化部署**：Git push 后自动构建
- ✅ **分支预览**：每个分支自动创建预览环境
- ✅ **一键回滚**：轻松回退到任何历史版本
- ✅ **构建日志**：在线查看构建过程
- ✅ **团队协作**：无需共享部署凭证

## 🔌 API 接口

### 公开接口（无需鉴权）

- `GET /api/tree` - 获取树形结构数据（带 24 小时缓存）
- `GET /api/search?q=关键词` - 搜索人物（带 5 分钟缓存）
- `GET /api/persons` - 获取所有人物数据（扁平结构，带 1 小时缓存）
- `GET /api/persons/:id` - 获取单个人物数据

### 管理接口（需要 Basic Auth）

- `POST /api/auth/login` - 登录验证
  ```json
  {
    "username": "admin",
    "password": "123123123"
  }
  ```

- `GET /api/admin/persons` - 获取人物列表（带分页和搜索）
- `POST /api/admin/persons` - 创建人物
- `PUT /api/admin/persons/:id` - 更新人物
- `DELETE /api/admin/persons/:id` - 删除人物

## 🛣️ 路由说明

- `/` - 族谱可视化展示页面（公开）
- `/login` - 后台登录页面
- `/admin` - 后台管理页面（需要登录）

## 🔐 后台管理

### 默认登录信息

- 用户名: `admin`
- 密码: `123123123`

⚠️ **重要**: 部署到生产环境时，请务必在 Cloudflare Pages 环境变量中修改默认密码！

### 管理功能

- ✅ 查看所有人物列表
- 🔍 搜索人物（按姓名、字号）
- ➕ 添加新人物
- ✏️ 编辑人物信息
- 🗑️ 删除人物
- 📝 管理配偶信息

## 📝 数据结构

### Person（人物）

```typescript
interface Person {
  id: string;
  surname: string;              // 姓
  name: string;                 // 名
  style_name?: string;          // 字号
  gender: number;               // 性别 (0: 女, 1: 男)
  desc?: string;                // 简介
  parent_id?: string;           // 父辈ID
  lineage?: number;             // 世系
  zhou_lineage?: number;        // 周氏世系
  xianyou_lineage?: number;     // 仙游世系
  putian_lineage?: number;      // 莆田世系
  faction?: string;             // 房派
  branch?: string;              // 分支
  lunar_birthday_date?: {       // 农历生日
    year?: string;
    month?: string;
    day?: string;
    hour?: string;
    ganzhi?: string;
  };
  lunar_decease_date?: {        // 农历忌日
    year?: string;
    month?: string;
    day?: string;
    hour?: string;
    ganzhi?: string;
  };
  spouses?: Spouse[];           // 配偶信息
}
```

### Spouse（配偶）

```typescript
interface Spouse {
  role: string;                 // 关系（配、娶、继配等）
  spouse: {
    name: string;               // 姓名
    desc?: string;              // 简介
    location?: string;          // 籍贯
    lunar_birthday_date?: {...};
    lunar_decease_date?: {...};
  };
  wedding_date?: string;
  lunar_wedding_date?: {...};
}
```

## 🗂️ 数据库 Schema

项目使用两张表：

1. **persons** - 存储人物主要信息
2. **spouses** - 存储配偶关系信息

详见 [schema.sql](schema.sql)

## ⚙️ 环境变量

### wrangler.toml

```toml
[vars]
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "123123123"
```

### Cloudflare Pages 环境变量

在生产环境中，通过 Cloudflare Dashboard 设置：

- `ADMIN_USERNAME` - 管理员用户名
- `ADMIN_PASSWORD` - 管理员密码（请修改默认值！）

## 🔧 开发建议

- 在本地开发时，使用 `--local` 参数运行 D1 命令以使用本地数据库
- 生产环境的数据库和本地数据库是分离的
- 建议定期备份 D1 数据库数据
- 修改密码后，清除浏览器 localStorage 中的 `authToken`

## 📜 可用脚本

- `pnpm dev` - 启动前端开发服务器
- `pnpm build` - 构建生产环境代码
- `pnpm preview` - 预览生产构建
- `node import-data.js` - 运行数据导入脚本
- `npx wrangler pages dev dist` - 启动 Pages 开发服务器
- `npx wrangler pages deploy dist` - 部署到 Cloudflare Pages

## 📚 相关文档

- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [Cloudflare D1 文档](https://developers.cloudflare.com/d1/)
- [Cloudflare Pages 文档](https://developers.cloudflare.com/pages/)
- [Vue 3 文档](https://vuejs.org/)
- [AntV G6 文档](https://g6.antv.vision/)

## 📄 License

MIT
