import { existsSync, cpSync } from 'fs';
import { join } from 'path';

console.log('🔧 准备 Cloudflare Pages 部署...');

const distDir = 'dist';
const srcDir = 'src';
const functionsDir = 'functions';

// 1. 复制 src 目录到 dist（functions 需要）
if (existsSync(srcDir)) {
  console.log('📁 复制 src 目录到 dist...');
  cpSync(srcDir, join(distDir, srcDir), { recursive: true });
} else {
  console.warn('⚠️  警告: src 目录不存在');
}

// 2. 复制 functions 目录到 dist
if (existsSync(functionsDir)) {
  console.log('📁 复制 functions 目录到 dist...');
  cpSync(functionsDir, join(distDir, functionsDir), { recursive: true });
} else {
  console.warn('⚠️  警告: functions 目录不存在');
}

console.log('✅ Cloudflare Pages 构建准备完成！');
