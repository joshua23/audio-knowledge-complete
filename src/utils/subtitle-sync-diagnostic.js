/**
 * 字幕同步诊断工具
 * 用于诊断和修复字幕与音频不同步的问题
 */

/**
 * 诊断字幕同步问题
 * @param {Array} chapters - 章节数据
 * @param {Array} subtitles - 生成的字幕数据
 * @returns {Object} 诊断报告
 */
export function diagnoseSubtitleSync(chapters, subtitles) {
  console.log('=== 字幕同步诊断 ===\n');

  const report = {
    totalChapters: chapters.length,
    totalSubtitles: subtitles.length,
    issues: [],
    recommendations: []
  };

  let expectedTime = 0;
  let actualTime = 0;

  chapters.forEach((chapter, index) => {
    const chapterSubtitles = subtitles.filter(sub => sub.chapterId === chapter.id);

    console.log(`\n📖 章节 ${index + 1}: ${chapter.title}`);
    console.log(`   旁白字数: ${chapter.narration?.length || 0}`);
    console.log(`   预期时长: ${chapter.duration}s`);
    console.log(`   字幕数量: ${chapterSubtitles.length}`);

    if (chapterSubtitles.length > 0) {
      const firstSubtitle = chapterSubtitles[0];
      const lastSubtitle = chapterSubtitles[chapterSubtitles.length - 1];

      const subtitleStart = firstSubtitle.startTime;
      const subtitleEnd = lastSubtitle.endTime;
      const subtitleDuration = subtitleEnd - subtitleStart;

      console.log(`   字幕时间: ${subtitleStart.toFixed(2)}s - ${subtitleEnd.toFixed(2)}s (${subtitleDuration.toFixed(2)}s)`);

      // 检查时间偏移
      if (Math.abs(subtitleStart - expectedTime) > 0.5) {
        const issue = {
          type: 'TIME_OFFSET',
          chapter: chapter.title,
          expected: expectedTime,
          actual: subtitleStart,
          offset: subtitleStart - expectedTime
        };
        report.issues.push(issue);
        console.log(`   ⚠️ 时间偏移: 预期 ${expectedTime.toFixed(2)}s, 实际 ${subtitleStart.toFixed(2)}s (偏移 ${issue.offset.toFixed(2)}s)`);
      }

      // 检查时长匹配
      if (Math.abs(subtitleDuration - chapter.duration) > 1.0) {
        const issue = {
          type: 'DURATION_MISMATCH',
          chapter: chapter.title,
          expected: chapter.duration,
          actual: subtitleDuration,
          difference: subtitleDuration - chapter.duration
        };
        report.issues.push(issue);
        console.log(`   ⚠️ 时长不匹配: 预期 ${chapter.duration.toFixed(2)}s, 实际 ${subtitleDuration.toFixed(2)}s (差异 ${issue.difference.toFixed(2)}s)`);
      }

      // 显示具体字幕
      chapterSubtitles.forEach((sub, idx) => {
        console.log(`      ${idx + 1}. [${sub.startTime.toFixed(2)}s-${sub.endTime.toFixed(2)}s] "${sub.text}"`);
      });
    }

    expectedTime += chapter.duration;
  });

  // 生成建议
  if (report.issues.length > 0) {
    console.log('\n\n📋 诊断建议:\n');

    const timeOffsetIssues = report.issues.filter(i => i.type === 'TIME_OFFSET');
    if (timeOffsetIssues.length > 0) {
      report.recommendations.push('存在时间偏移问题，建议检查前置章节的音频时长是否准确');
      console.log('⚠️ 存在时间偏移问题，建议检查前置章节的音频时长是否准确');
    }

    const durationIssues = report.issues.filter(i => i.type === 'DURATION_MISMATCH');
    if (durationIssues.length > 0) {
      report.recommendations.push('存在时长不匹配问题，建议使用实际音频时长而非估算时长');
      console.log('⚠️ 存在时长不匹配问题，建议使用实际音频时长而非估算时长');
    }
  } else {
    console.log('\n✅ 未发现明显的字幕同步问题');
  }

  return report;
}

/**
 * 修复字幕时间偏移
 * @param {Array} subtitles - 原始字幕数组
 * @param {number} offset - 时间偏移量（秒），正数表示延后，负数表示提前
 * @returns {Array} 修复后的字幕数组
 */
export function adjustSubtitleTiming(subtitles, offset) {
  console.log(`\n🔧 调整字幕时间，偏移量: ${offset.toFixed(2)}s\n`);

  return subtitles.map(subtitle => ({
    ...subtitle,
    startTime: Math.max(0, subtitle.startTime + offset),
    endTime: subtitle.endTime + offset
  }));
}

/**
 * 为特定章节调整字幕时间
 * @param {Array} subtitles - 原始字幕数组
 * @param {string} chapterId - 章节ID
 * @param {number} offset - 时间偏移量（秒）
 * @returns {Array} 修复后的字幕数组
 */
export function adjustChapterSubtitleTiming(subtitles, chapterId, offset) {
  console.log(`\n🔧 调整章节 ${chapterId} 的字幕时间，偏移量: ${offset.toFixed(2)}s\n`);

  let shouldAdjust = false;

  return subtitles.map(subtitle => {
    if (subtitle.chapterId === chapterId) {
      shouldAdjust = true;
    }

    if (shouldAdjust) {
      return {
        ...subtitle,
        startTime: Math.max(0, subtitle.startTime + offset),
        endTime: subtitle.endTime + offset
      };
    }

    return subtitle;
  });
}

/**
 * 导出字幕时间对比报告
 * @param {Array} chapters - 章节数据
 * @param {Array} subtitles - 字幕数据
 * @returns {string} Markdown 格式的报告
 */
export function exportSyncReport(chapters, subtitles) {
  let report = '# 字幕同步时间对比报告\n\n';
  report += `生成时间: ${new Date().toLocaleString()}\n\n`;
  report += '| 章节 | 旁白内容 | 预期时间 | 字幕时间 | 偏移量 |\n';
  report += '|------|---------|---------|---------|--------|\n';

  let cumulativeTime = 0;

  chapters.forEach((chapter, index) => {
    const chapterSubtitles = subtitles.filter(sub => sub.chapterId === chapter.id);

    if (chapterSubtitles.length > 0) {
      chapterSubtitles.forEach((sub, subIndex) => {
        const expectedStart = cumulativeTime;
        const offset = sub.startTime - expectedStart;

        report += `| ${index + 1}-${subIndex + 1} | ${sub.text} | ${expectedStart.toFixed(2)}s | ${sub.startTime.toFixed(2)}s | ${offset > 0 ? '+' : ''}${offset.toFixed(2)}s |\n`;

        if (subIndex < chapterSubtitles.length - 1) {
          cumulativeTime = sub.endTime;
        }
      });
    }

    cumulativeTime += chapter.duration;
  });

  return report;
}
