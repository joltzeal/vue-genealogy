import { existsSync, rmSync, copyFileSync, cpSync } from 'fs';
import { join } from 'path';

console.log('🔧 准备 Cloudflare Pages 部署...');

const distDir = 'dist';
const workerJsDir = join(distDir, '_worker.js');
const workerJsFile = '_worker.js';
const srcDir = 'src';

// 1. 删除 Vite 创建的 _worker.js 目录（如果存在）
if (existsSync(workerJsDir)) {
  console.log('🗑️  删除 Vite 创建的 _worker.js 目录...');
  rmSync(workerJsDir, { recursive: true, force: true });
}

// 2. 复制 _worker.js 文件到 dist
if (existsSync(workerJsFile)) {
  console.log('📄 复制 _worker.js 到 dist...');
  copyFileSync(workerJsFile, join(distDir, workerJsFile));
} else {
  console.warn('⚠️  警告: _worker.js 文件不存在');
}

// 3. 复制 src 目录到 dist（worker 需要）
if (existsSync(srcDir)) {
  console.log('📁 复制 src 目录到 dist...');
  cpSync(srcDir, join(distDir, srcDir), { recursive: true });
} else {
  console.warn('⚠️  警告: src 目录不存在');
}

console.log('✅ Cloudflare Pages 构建准备完成！');
