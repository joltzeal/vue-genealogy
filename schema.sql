-- 族谱人物表
CREATE TABLE IF NOT EXISTS persons (
  id TEXT PRIMARY KEY,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  surname TEXT NOT NULL,
  name TEXT,
  style_name TEXT,
  nickname TEXT,
  posthumous_title TEXT,
  style_name_level TEXT,
  gender INTEGER NOT NULL,
  desc TEXT,
  sort INTEGER DEFAULT 1,
  identity TEXT,
  status TEXT,
  birthday_date TEXT,
  decease_date TEXT,
  lunar_decease_date_day TEXT,
  lunar_decease_date_hour TEXT,
  lunar_decease_date_year TEXT,
  lunar_decease_date_month TEXT,
  lunar_decease_date_ganzhi TEXT,
  lunar_birthday_date_day TEXT,
  lunar_birthday_date_hour TEXT,
  lunar_birthday_date_year TEXT,
  lunar_birthday_date_month TEXT,
  lunar_birthday_date_ganzhi TEXT,
  parent_id TEXT,
  avatar TEXT,
  lineage INTEGER,
  zhou_lineage INTEGER,
  xianyou_lineage INTEGER,
  putian_lineage INTEGER,
  faction TEXT,
  branch TEXT,
  spouses TEXT DEFAULT '[]'
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_persons_parent_id ON persons(parent_id);
CREATE INDEX IF NOT EXISTS idx_persons_lineage ON persons(lineage);
CREATE INDEX IF NOT EXISTS idx_persons_name ON persons(name);
