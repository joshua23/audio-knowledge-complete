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
      console.log('[GeminiAIParser] ✅ 收到响应', data);

      // 提取文本内容 - 增加详细的错误检查
      if (!data.candidates || data.candidates.length === 0) {
        console.error('[GeminiAIParser] API响应:', JSON.stringify(data, null, 2));
        throw new Error('Gemini API 没有返回候选结果');
      }

      const candidate = data.candidates[0];
      if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
        console.error('[GeminiAIParser] 候选内容格式错误:', JSON.stringify(candidate, null, 2));
        throw new Error('Gemini API 返回的内容格式不正确');
      }

      const textContent = candidate.content.parts[0].text;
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
- 根据内容复杂度动态规划幕数，不要硬编码固定数量

## 内容分析与幕数规划

**内容复杂度评估：**
- 总内容量：核心概念数量、关键信息点数量
- 信息层次：主题数、子概念数、支撑数据数
- 数据复杂度：图表需求、数据维度、对比关系
- 逻辑结构：内容间的递进/并列/因果关系

**幕数规划策略：**
- 简单介绍（1-2个核心概念）：3-4幕
- 标准解释（3-4个主要概念）：5-7幕
- 复杂分析（5+概念，多维度）：8-12幕
- 综合呈现（多主题，深度分析）：12+幕

**内容密度标准：**
每幕必须包含：主标题 + 2-4个实质要点 + 具体说明/数据/案例
禁止内容稀薄：避免仅有标题或单一要点的空洞页面

**内容适配检查：**
- Grid-2布局：每个卡片最多3个要点，总计不超过6个要点
- Grid-3布局：每个卡片最多3个要点，总计不超过9个要点，超过必须拆分为两幕
- MECE布局：3层分解，每层最多4个分类，确保互斥且完整
- Matrix布局：四象限各自最多2个要点，总计不超过8个要点
- Flow布局：最多6个主要步骤，每步骤详细说明不超过4个要点
- DataFirst：数据指标不超过6个，配说明文字要简洁
- ChartFocus：根据图表类型和内容需要设计，确保图表清晰可读

**自动拆分规则：**
- 检测到内容溢出风险时，智能拆分为多幕
- 保持逻辑连贯性，相关内容优先组合在同一幕
- 拆分时优先保持概念完整性，避免强行切断逻辑链
- 拆分后重新评估幕数总量，确保每幕内容饱满但不拥挤
- 必要时将Grid-3改为两个Grid-2，或将复杂Split改为两个简单Split

## 分镜（Scenes）设计规范

### 布局类型智能选择

**概念解释类：**
• Grid-2：并列对比展示（适合优缺点、前后对比、二元分析，总计≤6要点）
• Grid-3：三要素展示（适合特性列举、三大支柱、并列要素，总计≤9要点）
• MECE：分类树布局（适合问题分解、结构化分析、"不重不漏"思维，2-3层分解）
• Matrix：矩阵分析（适合四象限分析、SWOT分析、二维评估，四象限各≤2要点）

**数据展示类：**
• DataFirst：静态指标展示（KPI仪表盘、关键数值、百分比进度，≤6个独立指标）
• ChartFocus：动态图表分析（时间序列、趋势对比、构成分析、多维数据，需要图表可视化）

**流程时序类：**
• Flow：步骤流程图（操作指南、时序展示、工作流程，≤6主要步骤）
  - Flow-Swimlanes：泳道式布局（分阶段、多层级流程，最多3个泳道）
  - Flow-Timeline：时间轴布局（时序发展、里程碑展示，最多5个节点）
  - Flow-Cascade：分层级联式（主次流程、层级关系）

**智能选择依据：**
- 包含时间维度（月度/季度/年度数据）→ ChartFocus
- 包含构成关系（占比/份额/分布）→ ChartFocus
- 包含对比分析（同比/环比/竞品对比）→ ChartFocus
- 包含趋势预测（增长/下降/预期目标）→ ChartFocus
- 仅展示当前状态数值（单一KPI/排行榜）→ DataFirst
- 解释概念原理（定义/机制/理论）→ MECE
- 并列要素展示（特点/优势/类型）→ Grid-2/Grid-3
- 操作步骤说明（流程/指南/时序）→ Flow
- 结构化分解问题（分类分析/问题拆解）→ MECE
- 二维度分析（四象限/SWOT/矩阵评估）→ Matrix

### 屏幕内容创作标准

**主标题设计：**
- 标题文案：具体明确的标题（如"Agent = 系统提示词 + 工具权限"）
- 位置：左上角/左侧居中
- 动效：Dissolve/Word Dissolve

**副标题设计：**（如有）
- 文案：对主标题的具体解释
- 位置：主标题下方16px间距

**卡片内容创作：**
- 卡片标题：具体概念名称
- 宽度：50%双列 / 100%单列
- 内容量控制：严格限制在3-4个要点以内
- 必须包含：要点标题 + 2-3句解释说明
- 视觉强调：关键词或数据高亮
- 动效：Push/Zoom入场

⚠️ JSON 格式规范（必须完整且有效）：

{
  "title": "视频标题（不超过20字）",
  "chapters": [
    {
      "title": "S<index> · <scene_title>",
      "layoutType": "Grid-2|Grid-3|MECE|Matrix|ChartFocus|DataFirst|Flow-Timeline|Flow-Swimlanes|Flow-Cascade",
      "narration": "完整的口语化旁白脚本（100-400字），要讲故事、传递信息、引导思考...",
      "content": {
        "mainTitle": "屏幕主标题（≤12字）",
        "subtitle": "副标题（可选）",
        "visualElements": [
          {
            "type": "card",
            "title": "卡片标题",
            "points": ["要点1（含说明）", "要点2（含说明）", "要点3（含说明）"],
            "highlight": "关键强调内容",
            "animationTiming": "出现时机"
          }
        ]
      },
      "duration": 60
    }
  ]
}

关键要点：
- 根据内容复杂度动态规划幕数（3-12幕或更多）
- 每幕内容饱满但不拥挤，严格遵守布局容量限制
- layoutType 根据内容特征智能选择，不要硬编码
- narration 旁白是核心！100-400字，口语化、完整、讲故事
- visualElements 要简洁，每个card最多3-4个points
- duration 按每分钟150字估算旁白时长
- ⚠️ 必须生成完整JSON，不能截断！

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

    // Step 1: 移除末尾明显不完整的内容
    // 查找最后一个完整的章节对象（以 } 结尾）
    const lastBraceIndex = repaired.lastIndexOf('}');

    if (lastBraceIndex === -1) {
      throw new Error('无法找到有效的JSON对象结构');
    }

    // 检查 } 之后是否有不完整的内容
    const afterLastBrace = repaired.substring(lastBraceIndex + 1).trim();

    // 如果 } 后面有逗号和其他内容（不完整的下一个章节），截断它
    if (afterLastBrace.startsWith(',')) {
      // 检查逗号后是否有完整的对象
      const afterComma = afterLastBrace.substring(1).trim();

      // 如果逗号后的内容不是完整的对象（没有配对的 { 和 }），则截断
      const openBracesAfter = (afterComma.match(/\{/g) || []).length;
      const closeBracesAfter = (afterComma.match(/\}/g) || []).length;

      if (openBracesAfter > closeBracesAfter) {
        // 有不完整的对象，截断到最后一个 }
        repaired = repaired.substring(0, lastBraceIndex + 1);
      }
    } else if (afterLastBrace.length > 0 && !afterLastBrace.match(/^[\s\]\}]*$/)) {
      // } 后面有其他非空白、非闭合括号的内容，也截断
      repaired = repaired.substring(0, lastBraceIndex + 1);
    }

    // Step 2: 移除末尾的尾随逗号（如果有）
    repaired = repaired.replace(/,(\s*[\]\}])/g, '$1');

    // Step 3: 智能补全缺失的括号
    const openBraces = (repaired.match(/\{/g) || []).length;
    const closeBraces = (repaired.match(/\}/g) || []).length;
    const openBrackets = (repaired.match(/\[/g) || []).length;
    const closeBrackets = (repaired.match(/\]/g) || []).length;

    // 需要补全的括号数量
    const missingCloseBrackets = openBrackets - closeBrackets;
    const missingCloseBraces = openBraces - closeBraces;

    // 补全数组闭合符（通常是 chapters 数组）
    if (missingCloseBrackets > 0) {
      repaired += '\n]'.repeat(missingCloseBrackets);
    }

    // 补全对象闭合符（通常是根对象）
    if (missingCloseBraces > 0) {
      repaired += '\n}'.repeat(missingCloseBraces);
    }

    console.log('[GeminiAIParser] 🔧 修复后的 JSON 长度:', repaired.length);
    console.log('[GeminiAIParser] 🔧 修复统计: 补全了', missingCloseBrackets, '个]和', missingCloseBraces, '个}');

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
