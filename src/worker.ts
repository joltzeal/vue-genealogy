import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { basicAuth } from 'hono/basic-auth';
import { cache } from 'hono/cache';

type Bindings = {
  DB: D1Database;
  ADMIN_USERNAME: string;
  ADMIN_PASSWORD: string;
};

interface Person {
  id: string;
  created_at?: string;
  updated_at?: string;
  surname: string;
  name: string;
  style_name?: string;
  nickname?: string;
  posthumous_title?: string;
  style_name_level?: string;
  gender: number;
  desc?: string;
  sort?: number;
  identity?: string;
  status?: string;
  birthday_date?: string;
  decease_date?: string;
  lunar_decease_date?: {
    day?: string;
    hour?: string;
    year?: string;
    month?: string;
    ganzhi?: string;
  };
  lunar_birthday_date?: {
    day?: string;
    hour?: string;
    year?: string;
    month?: string;
    ganzhi?: string;
  };
  parent_id?: string;
  avatar?: string;
  lineage?: number;
  zhou_lineage?: number;
  xianyou_lineage?: number;
  putian_lineage?: number;
  faction?: string;
  branch?: string;
  spouses?: Spouse[];
}

interface Spouse {
  role: string;
  spouse: {
    name: string;
    desc?: string;
    avatar?: string;
    location?: string;
    decease_date?: string;
    birthday_date?: string;
    lunar_decease_date?: {
      day?: string;
      hour?: string;
      year?: string;
      month?: string;
      ganzhi?: string;
    };
    lunar_birthday_date?: {
      day?: string;
      hour?: string;
      year?: string;
      month?: string;
      ganzhi?: string;
    };
  };
  wedding_date?: string;
  lunar_wedding_date?: {
    day?: string;
    hour?: string;
    year?: string;
    month?: string;
    ganzhi?: string;
  };
}

const app = new Hono<{ Bindings: Bindings }>();

// CORS 中间件
app.use('*', cors());

// 辅助函数：转换数据库行到 Person 对象
function rowToPerson(row: any): Person {
  const person: Person = {
    id: row.id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    surname: row.surname,
    name: row.name,
    style_name: row.style_name,
    nickname: row.nickname,
    posthumous_title: row.posthumous_title,
    style_name_level: row.style_name_level,
    gender: row.gender,
    desc: row.desc,
    sort: row.sort,
    identity: row.identity,
    status: row.status,
    birthday_date: row.birthday_date,
    decease_date: row.decease_date,
    parent_id: row.parent_id,
    avatar: row.avatar,
    lineage: row.lineage,
    zhou_lineage: row.zhou_lineage,
    xianyou_lineage: row.xianyou_lineage,
    putian_lineage: row.putian_lineage,
    faction: row.faction,
    branch: row.branch,
  };

  if (row.lunar_birthday_date_year || row.lunar_birthday_date_month || row.lunar_birthday_date_day) {
    person.lunar_birthday_date = {
      day: row.lunar_birthday_date_day,
      hour: row.lunar_birthday_date_hour,
      year: row.lunar_birthday_date_year,
      month: row.lunar_birthday_date_month,
      ganzhi: row.lunar_birthday_date_ganzhi,
    };
  }

  if (row.lunar_decease_date_year || row.lunar_decease_date_month || row.lunar_decease_date_day) {
    person.lunar_decease_date = {
      day: row.lunar_decease_date_day,
      hour: row.lunar_decease_date_hour,
      year: row.lunar_decease_date_year,
      month: row.lunar_decease_date_month,
      ganzhi: row.lunar_decease_date_ganzhi,
    };
  }

  // 解析 spouses JSON 字段
  if (row.spouses) {
    try {
      person.spouses = JSON.parse(row.spouses);
    } catch (e) {
      person.spouses = [];
    }
  }

  return person;
}

// 辅助函数：Person 对象转数据库参数
function personToDbParams(person: Person) {
  return {
    id: person.id,
    surname: person.surname,
    name: person.name,
    style_name: person.style_name || null,
    nickname: person.nickname || null,
    posthumous_title: person.posthumous_title || null,
    style_name_level: person.style_name_level || null,
    gender: person.gender,
    desc: person.desc || null,
    sort: person.sort || 1,
    identity: person.identity || null,
    status: person.status || null,
    birthday_date: person.birthday_date || null,
    decease_date: person.decease_date || null,
    lunar_decease_date_day: person.lunar_decease_date?.day || null,
    lunar_decease_date_hour: person.lunar_decease_date?.hour || null,
    lunar_decease_date_year: person.lunar_decease_date?.year || null,
    lunar_decease_date_month: person.lunar_decease_date?.month || null,
    lunar_decease_date_ganzhi: person.lunar_decease_date?.ganzhi || null,
    lunar_birthday_date_day: person.lunar_birthday_date?.day || null,
    lunar_birthday_date_hour: person.lunar_birthday_date?.hour || null,
    lunar_birthday_date_year: person.lunar_birthday_date?.year || null,
    lunar_birthday_date_month: person.lunar_birthday_date?.month || null,
    lunar_birthday_date_ganzhi: person.lunar_birthday_date?.ganzhi || null,
    parent_id: person.parent_id || null,
    avatar: person.avatar || null,
    lineage: person.lineage || null,
    zhou_lineage: person.zhou_lineage || null,
    xianyou_lineage: person.xianyou_lineage || null,
    putian_lineage: person.putian_lineage || null,
    faction: person.faction || null,
    branch: person.branch || null,
    spouses: JSON.stringify(person.spouses || []),
  };
}

// 辅助函数：将扁平数据转换为树形结构
function buildTree(persons: Person[]): Person[] {
  const personMap = new Map<string, Person & { children?: Person[] }>();
  const roots: Person[] = [];

  // 第一步：创建所有节点的映射
  persons.forEach(person => {
    personMap.set(person.id, { ...person, children: [] });
  });

  // 第二步：构建父子关系
  persons.forEach(person => {
    const node = personMap.get(person.id)!;
    if (person.parent_id && personMap.has(person.parent_id)) {
      const parent = personMap.get(person.parent_id)!;
      if (!parent.children) {
        parent.children = [];
      }
      parent.children.push(node);
    } else {
      // 没有父节点的是根节点
      roots.push(node);
    }
  });

  // 第三步：对每个节点的 children 按 sort 排序
  const sortChildren = (node: Person & { children?: Person[] }) => {
    if (node.children && node.children.length > 0) {
      node.children.sort((a, b) => (a.sort || 0) - (b.sort || 0));
      node.children.forEach(sortChildren);
    }
  };

  roots.forEach(sortChildren);
  roots.sort((a, b) => (a.sort || 0) - (b.sort || 0));

  return roots;
}

// 公开 API 路由 - 获取所有人物（扁平数据，带缓存）
app.get(
  '/api/persons',
  cache({
    cacheName: 'genealogy-persons',
    cacheControl: 'max-age=3600', // 缓存 1 小时
  }),
  async (c) => {
    const result = await c.env.DB.prepare('SELECT * FROM persons ORDER BY CAST(id AS INTEGER)').all();
    const persons = result.results.map((row: any) => rowToPerson(row));

    // 添加 ETag 用于缓存验证
    const etag = `"${Date.now()}"`;
    c.header('ETag', etag);
    c.header('Cache-Control', 'public, max-age=3600');

    return c.json(persons);
  }
);

// 公开 API 路由 - 获取树形结构数据（长久缓存，用于族谱展示）
app.get(
  '/api/tree',
  cache({
    cacheName: 'genealogy-tree',
    cacheControl: 'max-age=86400', // 缓存 24 小时
  }),
  async (c) => {
    const result = await c.env.DB.prepare('SELECT * FROM persons ORDER BY CAST(id AS INTEGER)').all();
    const persons = result.results.map((row: any) => rowToPerson(row));

    // 转换为树形结构
    const tree = buildTree(persons);

    // 添加长久缓存控制
    c.header('Cache-Control', 'public, max-age=86400, immutable');
    c.header('ETag', `"tree-${Date.now()}"`);

    return c.json({
      data: tree,
      total: persons.length,
      timestamp: new Date().toISOString()
    });
  }
);

// 公开 API 路由 - 搜索人物（用于族谱搜索功能）
app.get('/api/search', async (c) => {
  const query = c.req.query('q') || '';

  if (!query.trim()) {
    return c.json([]);
  }

  const searchPattern = `%${query}%`;
  const result = await c.env.DB.prepare(`
    SELECT * FROM persons
    WHERE name LIKE ?
       OR surname LIKE ?
       OR style_name LIKE ?
       OR nickname LIKE ?
       OR posthumous_title LIKE ?
    ORDER BY CAST(id AS INTEGER)
    LIMIT 50
  `).bind(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern).all();

  const persons = result.results.map((row: any) => rowToPerson(row));

  // 短时间缓存搜索结果
  c.header('Cache-Control', 'public, max-age=300'); // 5分钟

  return c.json(persons);
});

app.get('/api/persons/:id', async (c) => {
  const personId = c.req.param('id');
  const result = await c.env.DB.prepare('SELECT * FROM persons WHERE id = ?').bind(personId).first();

  if (!result) {
    return c.json({ error: 'Person not found' }, 404);
  }

  const person = rowToPerson(result);
  return c.json(person);
});

// 登录接口
app.post('/api/auth/login', async (c) => {
  const { username, password } = await c.req.json();
  if (username === c.env.ADMIN_USERNAME && password === c.env.ADMIN_PASSWORD) {
    const token = btoa(`${username}:${password}`);
    return c.json({ success: true, token });
  }
  return c.json({ error: 'Invalid credentials' }, 401);
});

// 管理 API 路由（需要鉴权）
const admin = new Hono<{ Bindings: Bindings }>();

admin.use('*', async (c, next) => {
  const auth = basicAuth({
    username: c.env.ADMIN_USERNAME,
    password: c.env.ADMIN_PASSWORD,
  });
  return auth(c, next);
});

// 获取人物列表（带分页和搜索）
admin.get('/persons', async (c) => {
  const page = parseInt(c.req.query('page') || '1');
  const pageSize = parseInt(c.req.query('pageSize') || '20');
  const search = c.req.query('search') || '';

  const offset = (page - 1) * pageSize;

  // 构建查询条件
  let whereClause = '';
  const params: any[] = [];

  if (search) {
    whereClause = 'WHERE name LIKE ? OR surname LIKE ? OR style_name LIKE ?';
    const searchPattern = `%${search}%`;
    params.push(searchPattern, searchPattern, searchPattern);
  }

  // 获取总数
  const countQuery = `SELECT COUNT(*) as total FROM persons ${whereClause}`;
  const countResult = await c.env.DB.prepare(countQuery).bind(...params).first();
  const total = (countResult as any)?.total || 0;

  // 获取分页数据
  const dataQuery = `SELECT * FROM persons ${whereClause} ORDER BY CAST(id AS INTEGER) LIMIT ? OFFSET ?`;
  const result = await c.env.DB.prepare(dataQuery)
    .bind(...params, pageSize, offset)
    .all();

  const persons = result.results.map((row: any) => rowToPerson(row));

  return c.json({
    data: persons,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  });
});

// 创建人物
admin.post('/persons', async (c) => {
  const person: Person = await c.req.json();
  const params = personToDbParams(person);

  await c.env.DB.prepare(`
    INSERT INTO persons (
      id, surname, name, style_name, nickname, posthumous_title,
      style_name_level, gender, desc, sort, identity, status, birthday_date, decease_date,
      lunar_decease_date_day, lunar_decease_date_hour, lunar_decease_date_year,
      lunar_decease_date_month, lunar_decease_date_ganzhi, lunar_birthday_date_day,
      lunar_birthday_date_hour, lunar_birthday_date_year, lunar_birthday_date_month,
      lunar_birthday_date_ganzhi, parent_id, avatar, lineage, zhou_lineage,
      xianyou_lineage, putian_lineage, faction, branch, spouses
    ) VALUES (
      ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14,
      ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22, ?23, ?24, ?25, ?26,
      ?27, ?28, ?29, ?30, ?31, ?32
    )
  `).bind(...Object.values(params)).run();

  return c.json(person, 201);
});

// 更新人物
admin.put('/persons/:id', async (c) => {
  const personId = c.req.param('id');
  const person: Person = await c.req.json();
  const params = personToDbParams(person);

  await c.env.DB.prepare(`
    UPDATE persons SET
      surname = ?2, name = ?3, style_name = ?4, nickname = ?5, posthumous_title = ?6,
      style_name_level = ?7, gender = ?8, desc = ?9, sort = ?10, identity = ?11,
      status = ?12, birthday_date = ?13, decease_date = ?14, lunar_decease_date_day = ?15,
      lunar_decease_date_hour = ?16, lunar_decease_date_year = ?17, lunar_decease_date_month = ?18,
      lunar_decease_date_ganzhi = ?19, lunar_birthday_date_day = ?20, lunar_birthday_date_hour = ?21,
      lunar_birthday_date_year = ?22, lunar_birthday_date_month = ?23, lunar_birthday_date_ganzhi = ?24,
      parent_id = ?25, avatar = ?26, lineage = ?27, zhou_lineage = ?28, xianyou_lineage = ?29,
      putian_lineage = ?30, faction = ?31, branch = ?32, spouses = ?33, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?1
  `).bind(
    personId,
    params.surname,
    params.name,
    params.style_name,
    params.nickname,
    params.posthumous_title,
    params.style_name_level,
    params.gender,
    params.desc,
    params.sort,
    params.identity,
    params.status,
    params.birthday_date,
    params.decease_date,
    params.lunar_decease_date_day,
    params.lunar_decease_date_hour,
    params.lunar_decease_date_year,
    params.lunar_decease_date_month,
    params.lunar_decease_date_ganzhi,
    params.lunar_birthday_date_day,
    params.lunar_birthday_date_hour,
    params.lunar_birthday_date_year,
    params.lunar_birthday_date_month,
    params.lunar_birthday_date_ganzhi,
    params.parent_id,
    params.avatar,
    params.lineage,
    params.zhou_lineage,
    params.xianyou_lineage,
    params.putian_lineage,
    params.faction,
    params.branch,
    params.spouses
  ).run();

  return c.json(person);
});

// 删除人物
admin.delete('/persons/:id', async (c) => {
  const personId = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM persons WHERE id = ?').bind(personId).run();
  return c.json({ success: true });
});

app.route('/api/admin', admin);

export default app;
