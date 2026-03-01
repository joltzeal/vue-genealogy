// Cloudflare Pages Functions 中间件
// 处理所有 /api/* 请求

import app from '../src/worker';

export const onRequest: PagesFunction = async (context) => {
  return app.fetch(context.request, context.env, context);
};
