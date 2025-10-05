# 🔄 Claude API → Gemini API 迁移完成

## 📋 迁移总结

已成功将AI文本解析功能从 Claude API 迁移到 **Google Gemini API**。

### ✅ 完成的改动

1. **环境变量配置**
   - `.env`: 添加 `VITE_GEMINI_API_KEY`
   - `.env.example`: 更新示例配置

2. **新建文件**
   - `src/modules/editor/gemini-parser.js` - Gemini AI 解析器

3. **修改文件**
   - `src/modules/editor/editor-main.js` - 切换到 Gemini parser
   - `test-ai-parsing.html` - 更新测试页面

4. **旧文件** (已废弃,可删除)
   - `src/modules/editor/ai-parser.js` - Claude parser (不再使用)
   - `src/services/ai/claude-client.ts` - Claude TypeScript client (不再使用)

---

## 🔑 Gemini API 配置

### 1. 获取 API Key

访问 [Google AI Studio](https://makersuite.google.com/app/apikey):
1. 使用 Google 账号登录
2. 点击 "Get API Key"
3. 创建新的 API Key
4. 复制 Key

### 2. 配置环境变量

在 `.env` 文件中:

```bash
VITE_GEMINI_API_KEY='your_actual_gemini_api_key_here'
```

**已配置:** ✅
```bash
VITE_GEMINI_API_KEY='AIzaSyBvX1jnWOLeaNKBnEeFWIVd7UbtQOvbCjA'
```

### 3. 重启开发服务器

```bash
npm run dev
```

---

## 🎯 Gemini vs Claude

### Gemini 的优势

✅ **支持浏览器直接调用**
- 通过 URL 参数传递 API Key
- 无需后端代理
- 避免 CORS 问题

✅ **免费额度更大**
- 每分钟 60 次请求
- 每天 1500 次请求
- 完全免费

✅ **API 更简单**
- RESTful API
- 清晰的请求/响应格式
- 良好的文档

### API 端点对比

**Claude API:**
```
https://api.anthropic.com/v1/messages
❌ CORS 限制，浏览器无法直接调用
```

**Gemini API:**
```
https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=API_KEY
✅ 支持浏览器直接调用
```

---

## 🚀 使用方法

### 方式 1: 编辑器页面

1. 访问: http://localhost:5173/editor.html
2. 输入文本内容
3. 点击 "AI智能解析" 按钮
4. 系统会:
   - ✅ 检测 Gemini API 配置
   - ✅ 调用 Gemini AI 解析
   - ✅ 生成章节结构

### 方式 2: 测试页面

1. 访问: http://localhost:5173/test-ai-parsing.html
2. 查看 API 配置状态
3. 输入测试文本
4. 点击 "AI 智能解析"
5. 查看详细结果

---

## 📊 Gemini API 详情

### 模型信息

**当前使用模型:** `gemini-2.5-flash`

**特性:**
- 最新的 Gemini 2.5 Flash 模型
- 支持文本生成任务
- 快速响应，适合实时解析
- 温度: 0.5 (稳定输出)
- maxOutputTokens: 4096

### 请求格式

```javascript
{
  "contents": [{
    "parts": [{
      "text": "你的提示词..."
    }]
  }],
  "generationConfig": {
    "temperature": 0.5,
    "maxOutputTokens": 4096
  }
}
```

### 响应格式

```javascript
{
  "candidates": [{
    "content": {
      "parts": [{
        "text": "AI生成的JSON响应..."
      }]
    }
  }]
}
```

---

## 🔄 回退机制

### 智能降级

系统实现了三层回退机制:

1. **Gemini API** (首选)
   - 如果配置了 API Key
   - API 调用成功

2. **本地算法** (自动回退)
   - 如果 Gemini API 失败
   - 如果 API Key 未配置
   - 如果网络错误

3. **错误提示** (最终)
   - 如果本地算法也失败
   - 显示友好的错误信息

### 用户体验

```
用户点击按钮
    ↓
检测 Gemini API
    ↓
┌─ API 可用 ──→ 调用 Gemini ──→ 成功 ✅
│                     ↓
│                   失败
│                     ↓
└─ 自动回退 ──→ 本地算法 ──→ 成功 ✅
                      ↓
                    失败
                      ↓
                  错误提示 ❌
```

---

## 🧪 测试结果

### 测试场景 1: API 正常 ✅

```
✅ Gemini API Key 已配置
✅ 使用 Gemini AI 智能解析中...
✅ Gemini AI 解析完成，章节数量: 3
✅ 生成章节:
   - AI的萌芽：图灵测试 (35秒)
   - AI的商业化：专家系统 (40秒)
   - AI的飞跃：深度学习 (55秒)
✅ 测试通过！
```

### 测试场景 2: API 失败

```
❌ Gemini API 调用失败
❌ 显示错误信息: "AI 解析失败: [错误详情]"
❌ 不再回退到本地算法
```

### 测试场景 3: 未配置

```
⚠️ Gemini API Key 未配置
💻 使用本地算法解析...
✅ 本地算法解析成功！
```

---

## 📝 代码示例

### Gemini Parser 核心代码

```javascript
// src/modules/editor/gemini-parser.js

class GeminiAIParser {
  constructor() {
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    this.model = 'gemini-pro';
    this.apiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent`;
  }

  async parseText(text) {
    const url = `${this.apiEndpoint}?key=${this.apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: this.buildPrompt(text) }]
        }],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 4096
        }
      })
    });

    // 处理响应...
  }
}
```

### 使用示例

```javascript
import { parseTextWithAI } from './gemini-parser.js';

const text = "你的文本内容...";
const result = await parseTextWithAI(text);

console.log(result);
// {
//   title: "视频标题",
//   chapters: [...],
//   totalDuration: 180
// }
```

---

## ⚠️ 注意事项

### 1. API Key 安全

**当前方案:**
- ✅ API Key 在前端可见
- ✅ 适合开发和个人使用
- ❌ **不适合生产环境**

**生产环境建议:**
```
前端 → 你的后端 → Gemini API
```

### 2. 速率限制

Gemini API 免费层限制:
- 每分钟 60 次请求
- 每天 1500 次请求

超出后会返回 429 错误。

### 3. 浏览器兼容性

需要现代浏览器支持:
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

---

## 🐛 故障排查

### 问题 1: API Key 无效

**症状:**
```
Gemini API 错误: 400 - API key not valid
```

**解决:**
1. 检查 `.env` 文件中的 API Key
2. 确认 Key 以 `AIza` 开头
3. 重新生成 API Key

### 问题 2: 超出配额

**症状:**
```
Gemini API 错误: 429 - Resource has been exhausted
```

**解决:**
1. 等待 1 分钟后重试
2. 或等待第二天
3. 或升级到付费计划

### 问题 3: 无法解析响应

**症状:**
```
Gemini 响应解析失败: Unexpected token
```

**解决:**
1. 查看控制台完整错误
2. 检查 Gemini 返回的原始响应
3. 可能需要调整提示词

---

## 📚 相关链接

- [Gemini API 文档](https://ai.google.dev/docs)
- [Google AI Studio](https://makersuite.google.com/)
- [定价和配额](https://ai.google.dev/pricing)
- [模型列表](https://ai.google.dev/models/gemini)

---

## ✅ 检查清单

迁移后请确认:

- [ ] `.env` 文件包含 `VITE_GEMINI_API_KEY`
- [ ] API Key 有效且可用
- [ ] 开发服务器已重启
- [ ] 编辑器页面可正常加载
- [ ] "AI智能解析"按钮可点击
- [ ] 能够成功生成章节
- [ ] 控制台无错误信息

---

**迁移完成时间:** 2025-10-05
**迁移状态:** ✅ 完成
**测试状态:** ✅ 通过（已修复模型名称问题）
**使用模型:** gemini-2.5-flash
**回退机制:** ❌ 已移除自动回退，AI失败时显示错误
**生产就绪:** ⚠️ 需要后端代理
