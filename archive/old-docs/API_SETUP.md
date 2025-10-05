# API 配置指南

## 📋 概述

当前项目的"AI智能解析"功能**尚未配置Claude API**，使用的是**Mock本地算法**模拟AI行为。

要启用真实的Claude API功能，需要按以下步骤配置。

---

## ❌ 当前状态

### 真实功能（editor.html）
- ✅ **UI界面完整** - 文本编辑器、AI解析按钮、章节展示
- ✅ **基础交互正常** - 文本输入、字数统计、数据保存
- ⚠️ **使用Mock解析** - `mockParseText()` 本地算法，非真实AI
- ❌ **Claude API未配置** - 没有.env文件，没有API密钥

### 演示功能（首页模态框）
- ✅ **完全独立** - 使用硬编码Mock数据
- ✅ **展示流程完整** - 3步演示正常工作
- ✅ **不依赖API** - 纯前端演示

---

## 🔑 配置Claude API

### 步骤1：获取Claude API密钥

1. 访问 [Anthropic Console](https://console.anthropic.com/)
2. 登录账号（或注册新账号）
3. 进入 **API Keys** 页面
4. 点击 **Create Key** 创建新密钥
5. 复制生成的API密钥（格式：`sk-ant-...`）

### 步骤2：创建环境变量文件

在项目根目录创建 `.env` 文件：

```bash
# 复制示例文件
cp .env.example .env
```

或手动创建 `.env` 文件，内容如下：

```env
# Claude API Configuration
VITE_CLAUDE_API_KEY=sk-ant-api03-your-actual-api-key-here

# Azure Speech Services (可选，用于语音合成)
VITE_AZURE_SPEECH_KEY=your_azure_key
VITE_AZURE_SPEECH_REGION=eastus

# Application Settings
VITE_APP_ENV=production
```

⚠️ **重要**：
- 将 `sk-ant-api03-your-actual-api-key-here` 替换为你的真实API密钥
- `.env` 文件已加入 `.gitignore`，不会被提交到Git

### 步骤3：重启开发服务器

环境变量只在启动时加载，需要重启：

```bash
# 停止当前服务器 (Ctrl+C)
# 重新启动
npm run dev
```

### 步骤4：验证配置

打开浏览器控制台，在editor页面测试：

```javascript
// 应该显示你的API密钥（前几位）
console.log(import.meta.env.VITE_CLAUDE_API_KEY?.substring(0, 10));
```

---

## 🔄 当前Mock实现

在API配置完成前，系统使用本地算法（`mockParseText`）：

### 工作原理
```javascript
// src/scripts/editor.js:144-269
function mockParseText(text) {
  // 1. 按段落分割文本
  const paragraphs = text.split(/\n\n+/);

  // 2. 识别标题（检测章节标记）
  const isHeading = para.match(/^(Chapter|第\d+章|Section|\d+\.|Part)/i);

  // 3. 计算章节时长（150字/分钟）
  const duration = Math.round((wordCount / 150) * 60);

  // 4. 生成章节结构
  return {
    title: "提取的标题",
    chapters: [...],
    totalDuration: 总时长
  };
}
```

### 限制
- ❌ 不理解语义
- ❌ 不能智能划分内容
- ✅ 仅做简单的文本分割
- ✅ 可用于测试UI

---

## 🚀 启用真实Claude API

### 方案A：直接在editor.js中调用（推荐）

修改 `src/scripts/editor.js` 的 `handleParseText` 函数：

```javascript
async function handleParseText() {
  const text = textInput.value.trim();

  if (!text) {
    showNotification('请先输入文本内容', 'error');
    return;
  }

  showLoading('AI正在解析文本...');

  try {
    // 获取API密钥
    const apiKey = import.meta.env.VITE_CLAUDE_API_KEY;

    if (!apiKey) {
      // 如果没有API密钥，使用Mock
      console.warn('Claude API未配置，使用Mock解析');
      const parsedData = mockParseText(text);
      // ... 处理结果
      return;
    }

    // 调用Claude API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4096,
        messages: [{
          role: 'user',
          content: `解析以下文本为视频章节结构，返回JSON格式：
{
  "title": "标题",
  "chapters": [
    {
      "title": "章节标题",
      "content": "章节内容",
      "duration": 时长(秒),
      "narration": "旁白文本"
    }
  ],
  "totalDuration": 总时长
}

文本内容：
${text}`
        }]
      })
    });

    if (!response.ok) {
      throw new Error(`API错误: ${response.status}`);
    }

    const data = await response.json();
    const parsedData = JSON.parse(data.content[0].text);

    // 处理结果...
    currentProject.chapters = parsedData.chapters.map((ch, index) => ({
      id: `ch-${index}`,
      ...ch
    }));

    hideLoading();
    renderChapters();
    showNotification('AI解析成功！', 'success');

  } catch (error) {
    hideLoading();
    console.error('API调用失败:', error);
    showNotification('解析失败，请检查API配置', 'error');
  }
}
```

### 方案B：使用TypeScript的aiParser（需要构建）

如果要使用 `src/utils/aiParser.ts`：

1. **配置TypeScript构建**
```bash
npm install -D typescript @types/node
npx tsc src/utils/aiParser.ts --outDir dist --module es2020
```

2. **在editor.js中导入**
```javascript
import { parseTextToChapters } from '../dist/aiParser.js';
```

---

## 🧪 测试API连接

### 快速测试脚本

创建 `test-api.html`：

```html
<!DOCTYPE html>
<html>
<head>
  <title>API测试</title>
</head>
<body>
  <h1>Claude API 测试</h1>
  <button onclick="testAPI()">测试连接</button>
  <pre id="result"></pre>

  <script type="module">
    window.testAPI = async function() {
      const apiKey = import.meta.env.VITE_CLAUDE_API_KEY;
      const result = document.getElementById('result');

      if (!apiKey) {
        result.textContent = '❌ API密钥未配置';
        return;
      }

      result.textContent = '⏳ 测试中...';

      try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            model: 'claude-3-5-sonnet-20241022',
            max_tokens: 100,
            messages: [{ role: 'user', content: 'Say hello' }]
          })
        });

        const data = await response.json();
        result.textContent = '✅ API连接成功！\n\n' + JSON.stringify(data, null, 2);
      } catch (error) {
        result.textContent = '❌ API连接失败：\n' + error.message;
      }
    }
  </script>
</body>
</html>
```

---

## 📊 API使用成本

Claude API按token计费：

- **输入**: ~$3 / 1M tokens
- **输出**: ~$15 / 1M tokens
- **估算**: 每次解析约消耗 $0.01-0.05

建议：
1. 开发时使用Mock
2. 测试时使用真实API
3. 生产环境配置API密钥

---

## 🔒 安全建议

1. **永远不要提交 `.env` 到Git**
   ```bash
   # 已添加到 .gitignore
   .env
   .env.local
   ```

2. **前端API密钥暴露风险**
   - ⚠️ Vite的环境变量会打包到前端代码
   - 🔐 生产环境建议使用后端代理
   - 💡 或使用Anthropic的SDK with proxy

3. **推荐架构**（生产环境）
   ```
   前端 → 后端API → Claude API
          (隐藏密钥)
   ```

---

## ✅ 验证清单

配置完成后，检查以下项：

- [ ] `.env` 文件已创建
- [ ] `VITE_CLAUDE_API_KEY` 已设置正确的密钥
- [ ] 开发服务器已重启
- [ ] 控制台能读取到环境变量
- [ ] editor页面的"AI解析"按钮能调用API
- [ ] API返回的JSON格式正确
- [ ] 章节能正确显示在右侧

---

## 🆘 常见问题

### Q1: 环境变量读取不到
**A**: 确保：
- 变量名以 `VITE_` 开头
- 重启了开发服务器
- 使用 `import.meta.env.VITE_XXX` 读取

### Q2: API返回401错误
**A**: API密钥无效，检查：
- 密钥是否正确复制
- 是否有多余空格
- 密钥是否已过期

### Q3: CORS错误
**A**: 浏览器直接调用Claude API可能遇到CORS，建议：
- 使用后端代理
- 或使用Cloudflare Workers

### Q4: 想用Mock测试
**A**:
```javascript
// 临时禁用API，使用Mock
const USE_MOCK = true; // 设为true
if (USE_MOCK || !apiKey) {
  return mockParseText(text);
}
```

---

## 📚 相关文档

- [Anthropic API文档](https://docs.anthropic.com/claude/reference/getting-started-with-the-api)
- [Vite环境变量](https://vitejs.dev/guide/env-and-mode.html)
- 项目内文档：
  - `CLAUDE.md` - 项目架构
  - `DEMO_TEST.md` - 演示功能测试
  - `README_VIDEOGEN.md` - 完整说明
