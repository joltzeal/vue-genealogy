# 本地开发指南

## 快速开始

### 1. 安装依赖
```bash
pnpm install
```

### 2. 初始化数据库

创建本地 D1 数据库并初始化 schema：

```bash
# 执行 schema（本地）
pnpm d1:schema:local
```

### 3. 启动开发服务器

**需要同时运行两个终端：**

**终端 1 - 启动前端开发服务器：**
```bash
pnpm dev
```
这会在 `http://localhost:5173` 启动 Vite 开发服务器，支持热更新。

**终端 2 - 启动 API 服务器：**
```bash
pnpm dev:api
```
这会在 `http://localhost:8788` 启动 Cloudflare Workers 开发服务器。

### 4. 访问应用

打开浏览器访问：
- 前台：`http://localhost:5173`
- 后台：`http://localhost:5173/admin`
- 登录：`http://localhost:5173/login`

## 工作原理

- **Vite (5173端口)**：运行前端开发服务器
- **Wrangler (8788端口)**：运行 Cloudflare Workers API
- **Vite 代理**：所有 `/api/*` 请求会自动代理到 8788 端口

配置在 [vite.config.ts](vite.config.ts#L14-L19)：
```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8788',
      changeOrigin: true,
    },
  },
}
```

## 导入测试数据

### 方式一：使用示例数据

```bash
# 复制示例数据
cp data-example.json data.json

# 运行导入脚本
pnpm import-data

# 导入到本地数据库
pnpm d1:import:local
```

### 方式二：使用你自己的数据

1. 准备树形结构的数据，保存为 `data.json`
2. 运行导入脚本：
```bash
pnpm import-data
```
3. 导入到本地数据库：
```bash
pnpm d1:import:local
```

## 常见问题

### Q: API 请求返回 404？
**A:** 确保同时运行了 `pnpm dev` 和 `pnpm dev:api` 两个命令。

### Q: 数据库报错？
**A:** 先运行 `pnpm d1:schema:local` 初始化数据库表结构。

### Q: 登录失败？
**A:**
- 默认用户名：`admin`
- 默认密码：`123123123`
- 配置在 [wrangler.toml](wrangler.toml#L12-L13)

### Q: 修改代码后没有生效？
**A:**
- 前端代码修改：Vite 会自动热更新
- API 代码修改：需要重启 `pnpm dev:api`

## 完整开发流程示例

```bash
# 1. 安装依赖
pnpm install

# 2. 初始化本地数据库
pnpm d1:schema:local

# 3. （可选）导入测试数据
cp data-example.json data.json
pnpm import-data
pnpm d1:import:local

# 4. 在终端1启动前端
pnpm dev

# 5. 在终端2启动API
pnpm dev:api

# 6. 打开浏览器访问 http://localhost:5173
```

## 生产环境部署

详见 [README.md](README.md#🌐-部署到-cloudflare-pages)
