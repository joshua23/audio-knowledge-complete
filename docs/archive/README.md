# 📚 项目历史文档归档

本目录按照 MECE 原则（Mutually Exclusive, Collectively Exhaustive）组织项目历史文档。

## 📂 归档目录结构

### `/product-design/` - 产品与设计文档
产品需求和设计规范相关文档
- **PRD.md** - 产品需求文档
- **DESIGN_SPEC.md** - 设计规范文档

### `/planning/` - 规划与架构文档
项目规划、架构设计和重构计划
- **CLEANUP_PLAN.md** - 清理计划
- **MODULES.md** - 模块文档
- **PROJECT_RESTRUCTURE.md** - 项目重构文档
- **PROJECT_STATUS.md** - 项目状态（归档版本）
- **REMOTION_ANALYSIS.md** - Remotion 分析
- **REMOTION_INTEGRATION_PLAN.md** - Remotion 集成计划
- **REMOTION_MODULAR_PLAN.md** - Remotion 模块化计划

### `/html-pages/` - HTML 页面文件
独立的 HTML 页面（已被 React/Vite 应用替代）
- **editor.html** - 编辑器页面
- **preview.html** - 预览页面
- **preview-remotion.html** - Remotion 预览页面
- **help.html** - 帮助页面

### `/scripts/` - 工具脚本
开发过程中使用的工具脚本
- **generate_narration.py** - 旁白音频生成脚本（Python）

### `/` (根级) - 开发历史记录
按时间顺序保存的开发阶段文档：

#### 开发阶段文档
- **PHASE1_COMPLETE.md** - Phase 1 完成总结（基础架构和核心组件）
- **PHASE2_COMPLETE.md** - Phase 2 完成总结（视频渲染功能）
- **PHASE2_PLAN.md** - Phase 2 计划文档
- **PHASE3_PLAN.md** - Phase 3 计划文档
- **PHASE3_PROGRESS.md** - Phase 3 进度记录

#### 问题修复记录
- **BUTTON_FIX_SUMMARY.md** - 按钮功能修复总结
- **BUTTON_ISSUE_RESOLVED.md** - 按钮问题解决记录

#### 集成与迁移
- **INTEGRATION_COMPLETE.md** - 系统集成完成记录
- **GEMINI_MIGRATION.md** - Claude API → Gemini API 迁移完整记录
- **HARDCODING_ANALYSIS.md** - 硬编码分析文档
- **DELIVERY_SUMMARY.md** - 交付总结
- **COMPLETION_SUMMARY.md** - 完成总结

#### 项目状态快照
- **PROJECT_STATUS.md** - 历史项目状态快照

## 🎯 当前活跃文档

以下文档保留在项目根目录，作为当前活跃文档：

**根目录:**
- **README.md** - 项目主文档
- **CLAUDE.md** - Claude Code 工作指南
- **CONFIG_GUIDE.md** - 配置指南
- **progress.md** - 项目进度追踪

**docs/ 目录:**
- 当前无活跃文档（全部已按分类归档）

## 📝 归档原则

按照 MECE（Mutually Exclusive, Collectively Exhaustive）原则归档：

1. **相互独立** - 每个文档只归属于一个分类，无重叠
2. **完全穷尽** - 所有历史文档都有明确的归档位置
3. **清晰命名** - 目录名称明确表达内容类型和用途
4. **时间标记** - 保留文档的原始创建/修改时间信息

## 🗑️ 已清理内容

以下临时文件/目录已从项目中删除（都在 .gitignore 中）：
- `coverage/` - 测试覆盖率报告
- `coverage-dynamic/` - 动态测试覆盖率
- `out/` - 临时输出目录
- `playwright-report/` - Playwright 测试报告
- `test-results/` - 测试结果文件

构建输出目录保留（gitignored）：
- `dist/` - Vite 构建输出

## 📅 归档信息

最后更新: 2025-10-05
归档策略: MECE 分类法
维护状态: 定期更新
