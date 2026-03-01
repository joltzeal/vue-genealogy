// Cloudflare Pages Advanced Mode Worker
// 将所有请求路由到 Hono 应用

import app from './src/worker';

export default {
  async fetch(request, env, ctx) {
    return app.fetch(request, env, ctx);
  },
};
