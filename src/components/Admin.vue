<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from './ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationNext,
  PaginationPrevious,
} from './ui/pagination';

interface Person {
  id: string;
  surname: string;
  name: string;
  style_name?: string;
  nickname?: string;
  posthumous_title?: string;
  style_name_level?: string;
  gender: number;
  desc?: string;
  parent_id?: string;
  lineage?: number;
  zhou_lineage?: number;
  xianyou_lineage?: number;
  putian_lineage?: number;
  faction?: string;
  branch?: string;
  sort?: number;
  identity?: string;
  status?: string;
  spouses?: any[];
  created_at?: string;
  updated_at?: string;
}

const router = useRouter();
const persons = ref<Person[]>([]);
const loading = ref(false);
const searchQuery = ref('');
const editingPerson = ref<Person | null>(null);
const showDialog = ref(false);

// 分页相关（后端分页）
const currentPage = ref(1);
const pageSize = ref(20);
const totalRecords = ref(0);
const totalPages = ref(0);

// 表单数据
const formData = ref<Partial<Person>>({
  surname: '戴',
  gender: 1,
  sort: 1,
});

// 字辈选项
const zibei = '克周昌廷圣元起盛万世振德奕尧舜光大启文明';
const styleNameLevelOptions = zibei.split('').map(char => ({
  label: char,
  value: char,
}));

// 其他选项
const factionOptions = ['仁房', '义房', '礼房', '智房', '信房'];
const branchOptions = [
  '上仁房(一)', '上仁房(二)', '上仁房(三)', '上仁房(四)', '上仁房(五)',
  '上仁房(大厝)', '下仁房社仔边', '下仁房尾厝', '上礼房', '下礼房',
  '智房顶厝', '智房下厝'
];
const identityOptions = ['出嗣', '嗣子', '螟子', '赘子', '出赘', '两顾', '螟女', '养女'];
const statusOptions = ['失传', '失考', '不详', '殇'];

// 配偶相关选项
const spouseRoleOptions = [
  { label: '配', value: '配' },
  { label: '妾', value: '妾' },
  { label: '妣', value: '妣' },
  { label: '继妣', value: '继妣' },
  { label: '继配', value: '继配' },
  { label: '嫁', value: '嫁' }
];

const ganzhiOptions = [
  '甲子', '乙丑', '丙寅', '丁卯', '戊辰', '己巳', '庚午', '辛未', '壬申', '癸酉',
  '甲戌', '乙亥', '丙子', '丁丑', '戊寅', '己卯', '庚辰', '辛巳', '壬午', '癸未',
  '甲申', '乙酉', '丙戌', '丁亥', '戊子', '己丑', '庚寅', '辛卯', '壬辰', '癸巳',
  '甲午', '乙未', '丙申', '丁酉', '戊戌', '己亥', '庚子', '辛丑', '壬寅', '癸卯',
  '甲辰', '乙巳', '丙午', '丁未', '戊申', '己酉', '庚戌', '辛亥', '壬子', '癸丑',
  '甲寅', '乙卯', '丙辰', '丁巳', '戊午', '己未', '庚申', '辛酉', '壬戌', '癸亥'
].map(v => ({ label: v, value: v }));

const monthOptions = [
  '正月', '二月', '三月', '四月', '五月', '六月',
  '七月', '八月', '九月', '十月', '冬月', '腊月'
].map(v => ({ label: v, value: v }));

const dayOptions = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const label = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'][i];
  return { label, value: label };
});

const hourOptions = [
  '子时', '丑时', '寅时', '卯时', '辰时', '巳时',
  '午时', '未时', '申时', '酉时', '戌时', '亥时'
].map(v => ({ label: v, value: v }));

onMounted(() => {
  loadPersons();
});

// 手动搜索
function handleSearch() {
  currentPage.value = 1;
  loadPersons();
}

async function loadPersons() {
  if (loading.value) return;

  loading.value = true;
  try {
    const token = localStorage.getItem('authToken');
    // if (!token) {
    //   router.push('/login');
    //   return;
    // }

    const params = new URLSearchParams({
      page: currentPage.value.toString(),
      pageSize: pageSize.value.toString(),
      search: searchQuery.value,
    });

    const response = await fetch(`/api/admin/persons?${params}`, {
      // headers: {
      //   'Authorization': `Basic ${token}`,
      // },
    });

    if (response.ok) {
      const result = await response.json();
      persons.value = result.data;
      totalRecords.value = result.pagination.total;
      totalPages.value = result.pagination.totalPages;
    } else if (response.status === 401) {
      // router.push('/login');
    }
  } catch (error) {
    console.error('加载数据失败:', error);
  } finally {
    loading.value = false;
  }
}

// 根据字辈计算世系
function getLineageByZibei(zi: string) {
  const baseLineage = {
    lineage: 82,
    zhou_lineage: 28,
    xianyou_lineage: 23,
    putian_lineage: 21,
  };

  const index = zibei.indexOf(zi);
  if (index === -1) return baseLineage;

  return {
    lineage: baseLineage.lineage + index,
    zhou_lineage: baseLineage.zhou_lineage + index,
    xianyou_lineage: baseLineage.xianyou_lineage + index,
    putian_lineage: baseLineage.putian_lineage + index,
  };
}

function handleStyleLevelChange(value: any) {
  if (typeof value === 'string') {
    const lineages = getLineageByZibei(value);
    Object.assign(formData.value, lineages);
  }
}

async function savePerson() {
  const token = localStorage.getItem('authToken');
  if (!token) {
    router.push('/login');
    return;
  }

  // 验证必填字段
  if (!formData.value.name || !formData.value.surname) {
    alert('请填写姓名');
    return;
  }

  try {
    const method = editingPerson.value ? 'PUT' : 'POST';
    const url = editingPerson.value
      ? `/api/admin/persons/${editingPerson.value.id}`
      : '/api/admin/persons';

    const personData = {
      ...formData.value,
      id: editingPerson.value?.id || `person_${Date.now()}`,
      created_at: editingPerson.value?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${token}`,
      },
      body: JSON.stringify(personData),
    });

    if (response.ok) {
      showDialog.value = false;
      loadPersons();
      resetForm();
    } else if (response.status === 401) {
      router.push('/login');
    } else {
      alert('保存失败');
    }
  } catch (error) {
    console.error('保存失败:', error);
    alert('保存失败');
  }
}

async function deletePerson(id: string) {
  if (!confirm('确定要删除这个人物吗？此操作不可恢复！')) return;

  const token = localStorage.getItem('authToken');
  if (!token) {
    router.push('/login');
    return;
  }

  try {
    const response = await fetch(`/api/admin/persons/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Basic ${token}`,
      },
    });

    if (response.ok) {
      loadPersons();
    } else if (response.status === 401) {
      router.push('/login');
    }
  } catch (error) {
    console.error('删除失败:', error);
  }
}

function openEditDialog(person?: Person) {
  if (person) {
    editingPerson.value = person;
    formData.value = {
      ...person,
      spouses: person.spouses ? JSON.parse(JSON.stringify(person.spouses)) : []
    };
  } else {
    editingPerson.value = null;
    resetForm();
  }
  showDialog.value = true;
}

function resetForm() {
  formData.value = {
    surname: '戴',
    gender: 1,
    sort: 1,
    spouses: []
  };
}

function logout() {
  localStorage.removeItem('authToken');
  router.push('/login');
}

function goToPage(page: number) {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
    loadPersons();
  }
}

function addSpouse() {
  if (!formData.value.spouses) {
    formData.value.spouses = [];
  }
  formData.value.spouses.push({
    role: '配',
    spouse: {
      name: '',
      desc: '',
      avatar: '',
      location: '',
      birthday_date: '',
      decease_date: '',
      lunar_birthday_date: {
        year: '',
        ganzhi: '',
        month: '',
        day: '',
        hour: ''
      },
      lunar_decease_date: {
        year: '',
        ganzhi: '',
        month: '',
        day: '',
        hour: ''
      }
    },
    wedding_date: '',
    lunar_wedding_date: {
      year: '',
      ganzhi: '',
      month: '',
      day: '',
      hour: ''
    }
  });
}

function removeSpouse(index: number) {
  if (formData.value.spouses) {
    formData.value.spouses.splice(index, 1);
  }
}
</script>

<template>
  <div class="min-h-screen bg-background">
    <!-- Header -->
    <header class="bg-card border-b px-6 py-4 sticky top-0 z-10">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold">族谱管理系统</h1>
          <p class="text-sm text-muted-foreground">人物信息管理</p>
        </div>
        <div class="flex items-center gap-4">
          <Button variant="outline" @click="() => router.push('/')">返回首页</Button>
          <Button variant="outline" @click="logout">退出登录</Button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="p-6 overflow-auto" style="height: calc(100vh - 80px);">
      <!-- Toolbar -->
      <div class="flex items-center justify-between mb-6 gap-4">
        <div class="flex items-center gap-2 flex-1">
          <Input
            v-model="searchQuery"
            placeholder="搜索姓名、字号..."
            class="max-w-sm"
            @keyup.enter="handleSearch"
          />
          <Button variant="outline" @click="handleSearch">搜索</Button>
          <Badge variant="secondary" v-if="totalRecords > 0">
            共 {{ totalRecords }} 条
          </Badge>
        </div>
        <Button @click="openEditDialog()">
          <span class="mr-2">+</span>
          添加人物
        </Button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="text-center py-12">
        <p class="text-muted-foreground">加载中...</p>
      </div>

      <!-- Table -->
      <div v-else class="bg-card rounded-lg border overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-muted">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium w-24">ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium">姓名</th>
                <th class="px-4 py-3 text-left text-sm font-medium">字号</th>
                <th class="px-4 py-3 text-left text-sm font-medium">字辈</th>
                <th class="px-4 py-3 text-left text-sm font-medium">性别</th>
                <th class="px-4 py-3 text-left text-sm font-medium">世系</th>
                <th class="px-4 py-3 text-left text-sm font-medium">房派</th>
                <th class="px-4 py-3 text-left text-sm font-medium">分支</th>
                <th class="px-4 py-3 text-left text-sm font-medium">排行</th>
                <th class="px-4 py-3 text-left text-sm font-medium w-40">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-for="person in persons" :key="person.id" class="hover:bg-muted/50">
                <td class="px-4 py-3 text-sm text-muted-foreground">{{ person.id }}</td>
                <td class="px-4 py-3 text-sm font-medium">
                  {{ person.name || person.style_name || person.nickname || '-' }}
                  <Badge v-if="person.posthumous_title" variant="outline" class="ml-2">
                    {{ person.posthumous_title }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ person.style_name || '-' }}</td>
                <td class="px-4 py-3 text-sm">
                  <Badge v-if="person.style_name_level" variant="secondary">
                    {{ person.style_name_level }}
                  </Badge>
                  <span v-else>-</span>
                </td>
                <td class="px-4 py-3 text-sm">
                  <Badge :variant="person.gender === 1 ? 'default' : 'destructive'">
                    {{ person.gender === 1 ? '男' : '女' }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ person.lineage || '-' }}</td>
                <td class="px-4 py-3 text-sm">{{ person.faction || '-' }}</td>
                <td class="px-4 py-3 text-sm">{{ person.branch || '-' }}</td>
                <td class="px-4 py-3 text-sm">{{ person.sort || '-' }}</td>
                <td class="px-4 py-3 text-sm">
                  <div class="flex items-center gap-2">
                    <Button size="sm" variant="outline" @click="openEditDialog(person)">
                      编辑
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      @click="deletePerson(person.id)"
                    >
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="persons.length === 0 && !loading" class="text-center py-12">
          <p class="text-muted-foreground">暂无数据</p>
        </div>

        <!-- 分页 -->
        <div v-if="totalRecords > 0" class="border-t px-4 py-4 flex items-center justify-between">
          <div class="text-sm text-muted-foreground">
            第 {{ currentPage }} / {{ totalPages }} 页
          </div>

          <Pagination
            v-slot="{ page }"
            :total="totalRecords"
            :sibling-count="1"
            show-edges
            :page="currentPage"
            :items-per-page="pageSize"
            @update:page="goToPage"
          >
            <PaginationContent>
              <PaginationFirst @click="goToPage(1)" :disabled="currentPage === 1" />
              <PaginationPrevious @click="goToPage(currentPage - 1)" :disabled="currentPage === 1" />

              <template v-for="(item, index) in page.items" :key="index">
                <PaginationItem
                  v-if="item.type === 'page'"
                  :value="item.value"
                  :is-active="item.value === currentPage"
                  @click="goToPage(item.value)"
                >
                  {{ item.value }}
                </PaginationItem>
                <PaginationEllipsis v-else :index="index" />
              </template>

              <PaginationNext @click="goToPage(currentPage + 1)" :disabled="currentPage === totalPages" />
              <PaginationLast @click="goToPage(totalPages)" :disabled="currentPage === totalPages" />
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </main>

    <!-- Edit Dialog -->
    <div v-if="showDialog" class="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div class="bg-card rounded-lg p-6 w-full max-w-4xl my-8">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-bold">
            {{ editingPerson ? '编辑人物' : '添加人物' }}
          </h2>
          <Button variant="ghost" size="sm" @click="showDialog = false">✕</Button>
        </div>

        <div class="max-h-[70vh] overflow-y-auto pr-2 space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- 基本信息 -->
            <Card>
              <CardHeader>
                <CardTitle>基本信息</CardTitle>
              </CardHeader>
              <CardContent class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="surname">姓 *</Label>
                  <Input id="surname" v-model="formData.surname" placeholder="戴" />
                </div>
                <div class="space-y-2">
                  <Label for="name">名 *</Label>
                  <Input id="name" v-model="formData.name" placeholder="请输入名" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="style_name">字</Label>
                  <Input id="style_name" v-model="formData.style_name" placeholder="请输入字" />
                </div>
                <div class="space-y-2">
                  <Label for="nickname">小名</Label>
                  <Input id="nickname" v-model="formData.nickname" placeholder="请输入小名" />
                </div>
              </div>

              <div class="space-y-2">
                <Label for="posthumous_title">谥号</Label>
                <Input id="posthumous_title" v-model="formData.posthumous_title" placeholder="请输入谥号" />
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="gender">性别 *</Label>
                  <Select v-model="formData.gender">
                    <SelectTrigger>
                      <SelectValue placeholder="选择性别" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem :value="1">男</SelectItem>
                      <SelectItem :value="0">女</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div class="space-y-2">
                  <Label for="sort">排行</Label>
                  <Input id="sort" v-model.number="formData.sort" type="number" min="1" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="identity">身份</Label>
                  <Select v-model="formData.identity">
                    <SelectTrigger>
                      <SelectValue placeholder="选择身份" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="item in identityOptions" :key="item" :value="item">
                        {{ item }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div class="space-y-2">
                  <Label for="status">状态</Label>
                  <Select v-model="formData.status">
                    <SelectTrigger>
                      <SelectValue placeholder="选择状态" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="item in statusOptions" :key="item" :value="item">
                        {{ item }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div class="space-y-2">
                <Label for="desc">简介</Label>
                <Textarea id="desc" v-model="formData.desc" placeholder="请输入简介" rows="3" />
              </div>
            </CardContent>
          </Card>

          <!-- 世系信息 -->
          <Card>
            <CardHeader>
              <CardTitle>世系信息</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <div class="space-y-2">
                <Label for="style_name_level">字辈</Label>
                <Select v-model="formData.style_name_level" @update:model-value="handleStyleLevelChange">
                  <SelectTrigger>
                    <SelectValue placeholder="选择字辈" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="item in styleNameLevelOptions" :key="item.value" :value="item.value">
                      {{ item.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="lineage">世系</Label>
                  <Input id="lineage" v-model.number="formData.lineage" type="number" />
                </div>
                <div class="space-y-2">
                  <Label for="zhou_lineage">胄后世系</Label>
                  <Input id="zhou_lineage" v-model.number="formData.zhou_lineage" type="number" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="xianyou_lineage">仙游世系</Label>
                  <Input id="xianyou_lineage" v-model.number="formData.xianyou_lineage" type="number" />
                </div>
                <div class="space-y-2">
                  <Label for="putian_lineage">莆田世系</Label>
                  <Input id="putian_lineage" v-model.number="formData.putian_lineage" type="number" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="faction">房派</Label>
                  <Select v-model="formData.faction">
                    <SelectTrigger>
                      <SelectValue placeholder="选择房派" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="item in factionOptions" :key="item" :value="item">
                        {{ item }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div class="space-y-2">
                  <Label for="branch">分支</Label>
                  <Select v-model="formData.branch">
                    <SelectTrigger>
                      <SelectValue placeholder="选择分支" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="item in branchOptions" :key="item" :value="item">
                        {{ item }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div class="space-y-2">
                <Label for="parent_id">父辈 ID</Label>
                <Input id="parent_id" v-model="formData.parent_id" placeholder="留空表示无父辈" />
              </div>
            </CardContent>
          </Card>
          </div>

          <!-- 配偶信息 -->
          <Card>
            <CardHeader>
              <div class="flex items-center justify-between">
                <CardTitle>配偶信息</CardTitle>
                <Button size="sm" @click="addSpouse">
                  <span class="mr-1">+</span>
                  添加配偶
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div v-if="!formData.spouses || formData.spouses.length === 0" class="text-sm text-muted-foreground text-center py-4">
                暂无配偶信息
              </div>

              <div v-else class="space-y-6">
                <div
                  v-for="(spouse, index) in formData.spouses"
                  :key="index"
                  class="border rounded-lg p-4 space-y-4"
                >
                  <div class="flex items-center justify-between mb-2">
                    <h4 class="font-medium">配偶 {{ index + 1 }}</h4>
                    <Button size="sm" variant="destructive" @click="removeSpouse(index)">删除</Button>
                  </div>

                  <!-- 配偶角色 -->
                  <div class="space-y-2">
                    <Label>关系</Label>
                    <Select v-model="spouse.role">
                      <SelectTrigger>
                        <SelectValue placeholder="选择关系" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem v-for="item in spouseRoleOptions" :key="item.value" :value="item.value">
                          {{ item.label }}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <!-- 配偶基本信息 -->
                  <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-2">
                      <Label>姓名</Label>
                      <Input v-model="spouse.spouse.name" placeholder="请输入姓名" />
                    </div>
                    <div class="space-y-2">
                      <Label>地点</Label>
                      <Input v-model="spouse.spouse.location" placeholder="请输入地点" />
                    </div>
                  </div>

                  <!-- 配偶简介 -->
                  <div class="space-y-2">
                    <Label>简介</Label>
                    <Textarea v-model="spouse.spouse.desc" placeholder="请输入简介" rows="2" />
                  </div>

                  <!-- 配偶生辰 -->
                  <div class="space-y-2">
                    <Label>生辰（公历）</Label>
                    <Input v-model="spouse.spouse.birthday_date" type="date" />
                  </div>

                  <!-- 配偶生辰（农历） -->
                  <div class="space-y-2">
                    <Label>生辰（农历）</Label>
                    <div class="grid grid-cols-5 gap-2">
                      <Input v-model="spouse.spouse.lunar_birthday_date.year" placeholder="年份" />
                      <Select v-model="spouse.spouse.lunar_birthday_date.ganzhi">
                        <SelectTrigger>
                          <SelectValue placeholder="干支" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in ganzhiOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Select v-model="spouse.spouse.lunar_birthday_date.month">
                        <SelectTrigger>
                          <SelectValue placeholder="月" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in monthOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Select v-model="spouse.spouse.lunar_birthday_date.day">
                        <SelectTrigger>
                          <SelectValue placeholder="日" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in dayOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Select v-model="spouse.spouse.lunar_birthday_date.hour">
                        <SelectTrigger>
                          <SelectValue placeholder="时" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in hourOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <!-- 配偶忌辰 -->
                  <div class="space-y-2">
                    <Label>忌辰（公历）</Label>
                    <Input v-model="spouse.spouse.decease_date" type="date" />
                  </div>

                  <!-- 配偶忌辰（农历） -->
                  <div class="space-y-2">
                    <Label>忌辰（农历）</Label>
                    <div class="grid grid-cols-5 gap-2">
                      <Input v-model="spouse.spouse.lunar_decease_date.year" placeholder="年份" />
                      <Select v-model="spouse.spouse.lunar_decease_date.ganzhi">
                        <SelectTrigger>
                          <SelectValue placeholder="干支" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in ganzhiOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Select v-model="spouse.spouse.lunar_decease_date.month">
                        <SelectTrigger>
                          <SelectValue placeholder="月" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in monthOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Select v-model="spouse.spouse.lunar_decease_date.day">
                        <SelectTrigger>
                          <SelectValue placeholder="日" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in dayOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Select v-model="spouse.spouse.lunar_decease_date.hour">
                        <SelectTrigger>
                          <SelectValue placeholder="时" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in hourOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <!-- 成婚日期 -->
                  <div class="space-y-2">
                    <Label>成婚日期（公历）</Label>
                    <Input v-model="spouse.wedding_date" type="date" />
                  </div>

                  <!-- 成婚日期（农历） -->
                  <div class="space-y-2">
                    <Label>成婚日期（农历）</Label>
                    <div class="grid grid-cols-5 gap-2">
                      <Input v-model="spouse.lunar_wedding_date.year" placeholder="年份" />
                      <Select v-model="spouse.lunar_wedding_date.ganzhi">
                        <SelectTrigger>
                          <SelectValue placeholder="干支" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in ganzhiOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Select v-model="spouse.lunar_wedding_date.month">
                        <SelectTrigger>
                          <SelectValue placeholder="月" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in monthOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Select v-model="spouse.lunar_wedding_date.day">
                        <SelectTrigger>
                          <SelectValue placeholder="日" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in dayOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Select v-model="spouse.lunar_wedding_date.hour">
                        <SelectTrigger>
                          <SelectValue placeholder="时" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="item in hourOptions" :key="item.value" :value="item.value">
                            {{ item.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div class="flex items-center justify-end gap-2 mt-6 pt-6 border-t">
          <Button variant="outline" @click="showDialog = false">取消</Button>
          <Button @click="savePerson">保存</Button>
        </div>
      </div>
    </div>
  </div>
</template>
