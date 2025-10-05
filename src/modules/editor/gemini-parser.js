/**
 * Gemini AI 文本解析器
 * 使用 Google Gemini API 进行智能文本解析
 */

import { getConfigValue } from '../../config/app-config.js';

/**
 * Gemini API 客户端类
 */
class GeminiAIParser {
  constructor() {
    // 从环境变量获取 API Key
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    // Gemini API 支持直接从浏览器调用(通过 URL 参数传递 API key)
    // 使用配置文件中的模型设置（支持环境变量覆盖）
    this.model = import.meta.env.VITE_GEMINI_MODEL || getConfigValue('ai.gemini.model', 'gemini-2.5-flash');
    this.apiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent`;

    if (!this.apiKey) {
      console.warn('[GeminiAIParser] ⚠️ Gemini API Key 未配置，将使用本地算法');
    } else {
      console.log('[GeminiAIParser] ✅ Gemini API Key 已配置');
    }
  }

  /**
   * 检查 API 是否已配置
   */
  isConfigured() {
    return !!this.apiKey && this.apiKey !== 'YOUR_GEMINI_API_KEY_HERE';
  }

  /**
   * 使用 Gemini AI 解析文本为章节结构
   * @param {string} text - 待解析的文本
   * @returns {Promise<Object>} 解析结果
   */
  async parseText(text) {
    if (!this.apiKey || this.apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
      throw new Error('Gemini API Key 未配置。请在 .env 文件中设置 VITE_GEMINI_API_KEY');
    }

    console.log('[GeminiAIParser] 🤖 使用 Gemini AI 解析文本，长度:', text.length);

    const prompt = this.buildPrompt(text);

    try {
      // Gemini API 通过 URL 参数传递 API key,避免 CORS 问题
      const url = `${this.apiEndpoint}?key=${this.apiKey}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: getConfigValue('ai.gemini.temperature', 0.5),
            maxOutputTokens: getConfigValue('ai.gemini.maxOutputTokens', 8192),
          }
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[GeminiAIParser] ❌ API 错误:', errorText);
        throw new Error(`Gemini API 错误: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('[GeminiAIParser] ✅ 收到响应');

      // 提取文本内容
      if (!data.candidates || data.candidates.length === 0) {
        throw new Error('Gemini API 没有返回候选结果');
      }

      const textContent = data.candidates[0].content.parts[0].text;
      console.log('[GeminiAIParser] 📝 Gemini 响应长度:', textContent.length);

      // 解析 JSON 响应
      const result = this.parseResponse(textContent);

      console.log('[GeminiAIParser] ✅ 解析完成，章节数:', result.chapters.length);
      return result;
    } catch (error) {
      console.error('[GeminiAIParser] ❌ 解析失败:', error);
      throw error;
    }
  }

  /**
   * 构建 Gemini AI 的提示词
   * @param {string} text
   * @returns {string}
   */
  buildPrompt(text) {
    // 使用配置文件中的提示词模板，支持自定义
    const templateFromConfig = getConfigValue('ai.gemini.promptTemplate', null);

    if (templateFromConfig) {
      // 如果配置了自定义模板，替换 {text} 占位符
      return templateFromConfig.replace('{text}', text);
    }

    // 使用默认提示词模板
    return `你是专业的视频分镜脚本创作助手。请将用户输入的文本内容解析为结构化的**视频分镜章节**。

⚠️ 重要约束：
- 这是为视频制作创建分镜，不是PPT制作！
- 必须生成完整有效的JSON，不能截断
- 如果内容过长，减少章节数量，确保每个章节完整

核心任务：
1. 从文本中提取或生成视频标题（不超过20个字）
2. 根据内容复杂度生成3-6个视频分镜（⚠️ 注意：优先保证质量和完整性，而非数量）
3. 每个分镜是一个完整的视频片段，包含旁白脚本、视觉设计、动画节奏

视频分镜创作规范：

**第一步：旁白脚本创作（最重要！）**

每个分镜必须先写好旁白脚本，旁白是视频的灵魂：

1. 旁白脚本要求：
   - 口语化表达，适合朗读，自然流畅
   - 每个分镜的旁白应该是一段完整的叙述（不要碎片化）
   - 按每分钟150字估算时长，单个分镜旁白建议100-400字
   - 旁白应该讲故事、传递信息、引导观众思考
   - 使用过渡词连接前后分镜，形成连贯的叙事

2. 旁白分段结构（每个分镜内部）：
   - 开场句：引入这一幕的主题（1-2句）
   - 主体内容：详细阐述核心信息（3-6句）
   - 过渡/总结：承上启下或强调要点（1-2句）

**第二步：视觉呈现设计（配合旁白）**

根据旁白内容智能选择最合适的视觉布局类型：

**概念解释类场景（讲解概念、原理、定义）：**
• Grid-2：并列对比（如：传统方法 vs 新方法、优点 vs 缺点）
• Grid-3：三要素展示（如：三大特点、三个阶段、三个维度）
• MECE：问题分解树（如：把复杂问题拆解成不重不漏的分类）

**数据展示类场景（展示数据、趋势、指标）：**
• ChartFocus：图表动画（折线图展示趋势、柱状图对比数据、饼图展示占比）
• DataFirst：关键指标（KPI仪表盘、核心数据、百分比进度）

**流程时序类场景（讲解步骤、流程、演化）：**
• Flow-Timeline：时间轴展示（历史发展、里程碑、项目进度）
• Flow-Swimlanes：泳道流程（多角色协作、分阶段流程）
• Flow-Cascade：层级流程（主流程+子流程、决策树）

**分析评估类场景（分析、评估、决策）：**
• Matrix：矩阵分析（四象限分析、SWOT、优先级矩阵）

**第三步：屏幕内容设计（简洁为主）**

视频不是PPT！屏幕内容要配合旁白节奏出现：

1. 主标题（必需）：
   - 简短精准（≤12字）
   - 可以是问题句、陈述句、关键词
   - 示例："什么是AI Agent？" / "增长的三大驱动力" / "2024年关键数据"

2. 可视化内容（根据布局类型）：
   - Grid类：每个卡片3-4个要点，随旁白逐条出现
   - Chart类：图表数据随旁白讲解逐步呈现
   - Flow类：流程节点随旁白步骤依次展开
   - Matrix类：四象限内容随旁白分析逐个填充
   - MECE类：分类树随旁白逐层展开

3. 动画节奏（关键！）：
   - 标题先出现（0-2秒）
   - 内容随旁白逐步展开（不要一次全显示）
   - 关键词/数据在旁白提到时高亮强调
   - 转场自然，避免生硬跳切

**第四步：时长估算**

- 基于旁白文本按每分钟150字计算
- 加上动画展开时间（约3-5秒）
- 单个分镜建议30-90秒（不宜过长）

⚠️ JSON 格式规范（必须完整且有效）：

{
  "title": "视频标题（不超过20字）",
  "chapters": [
    {
      "title": "S1 · 开场：主题",
      "layoutType": "Grid-2",
      "narration": "完整的口语化旁白脚本（100-400字），要讲故事、传递信息、引导思考...",
      "content": {
        "mainTitle": "屏幕主标题（≤12字）",
        "visualElements": [
          {
            "type": "card",
            "title": "要点标题",
            "points": ["要点1", "要点2", "要点3"],
            "animationTiming": "出现时机"
          }
        ]
      },
      "duration": 60
    }
  ]
}

关键要点：
- narration 旁白是核心！100-400字，口语化、完整、讲故事
- layoutType 选择：Grid-2/Grid-3/MECE/Matrix/ChartFocus/DataFirst/Flow-Timeline/Flow-Swimlanes/Flow-Cascade
- visualElements 要简洁，每个card最多3-4个points
- duration 按每分钟150字估算旁白时长
- ⚠️ 必须生成完整JSON，不能截断！如内容长，减少章节数

待解析的文本内容：
${text}`;
  }

  /**
   * 解析 Gemini 的响应
   * @param {string} responseText
   * @returns {Object}
   */
  parseResponse(responseText) {
    // 尝试从响应中提取 JSON
    let jsonText = responseText.trim();

    // 移除可能的 markdown 代码块标记
    jsonText = jsonText.replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```\s*$/, '');

    // 尝试查找 JSON 对象
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }

    try {
      // 解析 JSON
      const parsed = JSON.parse(jsonText);

      // 验证结构
      if (!parsed.title || !Array.isArray(parsed.chapters)) {
        throw new Error('Gemini 返回的 JSON 格式不正确');
      }

      // 计算总时长
      const totalDuration = parsed.chapters.reduce(
        (sum, ch) => sum + (ch.duration || 0),
        0
      );

      return {
        title: parsed.title,
        chapters: parsed.chapters,
        totalDuration,
      };
    } catch (parseError) {
      console.error('[GeminiAIParser] JSON 解析失败:', parseError);
      console.error('[GeminiAIParser] 原始响应长度:', responseText.length);

      // 尝试修复不完整的 JSON
      console.log('[GeminiAIParser] 🔧 尝试修复不完整的 JSON...');
      try {
        const repaired = this.repairIncompleteJSON(jsonText);
        console.log('[GeminiAIParser] ✅ JSON 修复成功');

        // 验证修复后的结构
        if (!repaired.title || !Array.isArray(repaired.chapters)) {
          throw new Error('修复后的 JSON 格式不正确');
        }

        const totalDuration = repaired.chapters.reduce(
          (sum, ch) => sum + (ch.duration || 0),
          0
        );

        return {
          title: repaired.title,
          chapters: repaired.chapters,
          totalDuration,
        };
      } catch (repairError) {
        console.error('[GeminiAIParser] ❌ JSON 修复失败:', repairError);
        throw new Error(`Gemini 响应解析失败: ${parseError.message}。内容可能过长，请尝试缩短文本或分段处理。`);
      }
    }
  }

  /**
   * 修复不完整的 JSON（尝试补全缺失的括号）
   * @param {string} incompleteJSON
   * @returns {Object}
   */
  repairIncompleteJSON(incompleteJSON) {
    let repaired = incompleteJSON.trim();

    // 查找最后一个完整的章节
    const lastCompleteChapterMatch = repaired.match(/\},\s*\{[^}]*$/);
    if (lastCompleteChapterMatch) {
      // 截断到最后一个完整章节
      const cutPoint = repaired.lastIndexOf('},', repaired.length - lastCompleteChapterMatch[0].length);
      if (cutPoint > 0) {
        repaired = repaired.substring(0, cutPoint + 1);
      }
    }

    // 补全缺失的括号
    const openBraces = (repaired.match(/\{/g) || []).length;
    const closeBraces = (repaired.match(/\}/g) || []).length;
    const openBrackets = (repaired.match(/\[/g) || []).length;
    const closeBrackets = (repaired.match(/\]/g) || []).length;

    // 补全数组
    if (openBrackets > closeBrackets) {
      repaired += '\n]'.repeat(openBrackets - closeBrackets);
    }

    // 补全对象
    if (openBraces > closeBraces) {
      repaired += '\n}'.repeat(openBraces - closeBraces);
    }

    console.log('[GeminiAIParser] 🔧 修复后的 JSON 长度:', repaired.length);

    return JSON.parse(repaired);
  }
}

// 创建单例实例
export const aiParser = new GeminiAIParser();

/**
 * 使用 AI 解析文本（主入口）
 * @param {string} text
 * @returns {Promise<Object>}
 */
export async function parseTextWithAI(text) {
  if (!aiParser.isConfigured()) {
    throw new Error('Gemini API 未配置。请在 .env 文件中设置 VITE_GEMINI_API_KEY');
  }

  return await aiParser.parseText(text);
}
