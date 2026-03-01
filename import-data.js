/**
 * 族谱数据导入脚本
 * 将树形数据转换为扁平数据并导入到 Cloudflare D1 数据库
 *
 * 使用方法:
 * 1. 将你的树形数据保存为 data.json 文件，放在项目根目录
 * 2. 运行: node import-data.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 读取树形数据
const treeData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json'), 'utf-8'));

// 将树形数据转换为扁平数组
function flattenTree(node, result = []) {
  // 创建人物对象的副本（不包含 children 和 created_at/updated_at）
  const { children, created_at, updated_at, spouses, ...personData } = node;

  // 添加到结果数组
  result.push({
    ...personData,
    spouses: spouses || [],
  });

  // 递归处理子节点
  if (children && children.length > 0) {
    children.forEach(child => flattenTree(child, result));
  }

  return result;
}

// 转换数据
const flatData = Array.isArray(treeData)
  ? treeData.flatMap(root => flattenTree(root))
  : flattenTree(treeData);

console.log(`共转换 ${flatData.length} 条人物数据`);

// 生成 SQL 插入语句
function generateSQL(persons) {
  const lines = [];

  // 生成人物插入语句
  for (const person of persons) {
    // 将 spouses 转换为 JSON 字符串
    const spousesJson = JSON.stringify(person.spouses || []).replace(/'/g, "''");

    const values = [
      `'${person.id}'`,
      `'${person.surname}'`,
      `'${person.name}'`,
      person.style_name ? `'${person.style_name}'` : 'NULL',
      person.nickname ? `'${person.nickname}'` : 'NULL',
      person.posthumous_title ? `'${person.posthumous_title}'` : 'NULL',
      person.style_name_level ? `'${person.style_name_level}'` : 'NULL',
      person.gender,
      person.desc ? `'${person.desc.replace(/'/g, "''")}'` : 'NULL',
      person.sort || 1,
      person.identity ? `'${person.identity}'` : 'NULL',
      person.status ? `'${person.status}'` : 'NULL',
      person.birthday_date ? `'${person.birthday_date}'` : 'NULL',
      person.decease_date ? `'${person.decease_date}'` : 'NULL',
      person.lunar_decease_date?.day ? `'${person.lunar_decease_date.day}'` : 'NULL',
      person.lunar_decease_date?.hour ? `'${person.lunar_decease_date.hour}'` : 'NULL',
      person.lunar_decease_date?.year ? `'${person.lunar_decease_date.year}'` : 'NULL',
      person.lunar_decease_date?.month ? `'${person.lunar_decease_date.month}'` : 'NULL',
      person.lunar_decease_date?.ganzhi ? `'${person.lunar_decease_date.ganzhi}'` : 'NULL',
      person.lunar_birthday_date?.day ? `'${person.lunar_birthday_date.day}'` : 'NULL',
      person.lunar_birthday_date?.hour ? `'${person.lunar_birthday_date.hour}'` : 'NULL',
      person.lunar_birthday_date?.year ? `'${person.lunar_birthday_date.year}'` : 'NULL',
      person.lunar_birthday_date?.month ? `'${person.lunar_birthday_date.month}'` : 'NULL',
      person.lunar_birthday_date?.ganzhi ? `'${person.lunar_birthday_date.ganzhi}'` : 'NULL',
      person.parent_id ? `'${person.parent_id}'` : 'NULL',
      person.avatar ? `'${person.avatar}'` : 'NULL',
      person.lineage || 'NULL',
      person.zhou_lineage || 'NULL',
      person.xianyou_lineage || 'NULL',
      person.putian_lineage || 'NULL',
      person.faction ? `'${person.faction}'` : 'NULL',
      person.branch ? `'${person.branch}'` : 'NULL',
      `'${spousesJson}'`,
    ];

    lines.push(
      `INSERT INTO persons (id, surname, name, style_name, nickname, posthumous_title, style_name_level, gender, desc, sort, identity, status, birthday_date, decease_date, lunar_decease_date_day, lunar_decease_date_hour, lunar_decease_date_year, lunar_decease_date_month, lunar_decease_date_ganzhi, lunar_birthday_date_day, lunar_birthday_date_hour, lunar_birthday_date_year, lunar_birthday_date_month, lunar_birthday_date_ganzhi, parent_id, avatar, lineage, zhou_lineage, xianyou_lineage, putian_lineage, faction, branch, spouses) VALUES (${values.join(', ')});`
    );
  }

  return lines.join('\n');
}

// 生成 SQL
const sql = generateSQL(flatData);

// 保存到文件
fs.writeFileSync(path.join(__dirname, 'import.sql'), sql);
console.log('SQL 文件已生成: import.sql');

// 也保存扁平化的 JSON 数据以便检查
fs.writeFileSync(path.join(__dirname, 'flat-data.json'), JSON.stringify(flatData, null, 2));
console.log('扁平化 JSON 已生成: flat-data.json');

console.log('\n使用方法:');
console.log('1. 创建 D1 数据库: npx wrangler d1 create genealogy');
console.log('2. 更新 wrangler.toml 中的 database_id');
console.log('3. 执行 schema: npx wrangler d1 execute genealogy --file=schema.sql --local');
console.log('4. 导入数据: npx wrangler d1 execute genealogy --file=import.sql --local');
