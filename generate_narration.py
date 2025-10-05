#!/usr/bin/env python3
"""
批量生成旁白音频文件
使用 Microsoft Azure Text-to-Speech API
"""

import os
import json
from pathlib import Path
from urllib import request
from urllib.error import HTTPError

import sys

# 从环境变量读取 Azure 凭据
AZURE_KEY = os.getenv("AZURE_SPEECH_KEY")
AZURE_REGION = os.getenv("AZURE_SPEECH_REGION", "eastus")

if not AZURE_KEY:
    print("错误: 未设置 AZURE_SPEECH_KEY 环境变量")
    print("\n请先配置环境变量:")
    print("  export AZURE_SPEECH_KEY='your_key'")
    print("  export AZURE_SPEECH_REGION='eastus'")
    print("\n或创建 .env 文件并添加:")
    print("  AZURE_SPEECH_KEY=your_key")
    print("  AZURE_SPEECH_REGION=eastus")
    sys.exit(1)

AZURE_ENDPOINT = f"https://{AZURE_REGION}.tts.speech.microsoft.com/cognitiveservices/v1"

OUTPUT_DIR = "public/audio/narration"

NARRATION_SCRIPTS = {
    "opening-1": "从对人的决策帮助的最终效果角度来看，到底哪一个可视化最能直接帮助决策的结果输出？",

    "ch1-1": "决策的四个阶段：从感知到行动",
    "ch1-2": "第一阶段：情境感知。了解当前状态和环境信息。",
    "ch1-3": "第二阶段：因果理解。分析问题的根本原因。",
    "ch1-4": "第三阶段：未来推演。预测不同行动可能产生的后果。",
    "ch1-5": "第四阶段：行动选择。做出最优决策并执行。",
    "ch1-6": "关键洞察：大多数可视化停留在描述性阶段，真正有效的可视化必须支持预测和行动。",

    "ch2-1": "可视化的决策效能金字塔：从低效到高效的四个层级",
    "ch2-2": "Level 1：描述性可视化。用户需要自己完成全部认知链条。",
    "ch2-3": "柱状图和饼图只展示数据本身，决策者需要自己分析原因、推测后果。",
    "ch2-4": "Level 2：诊断性可视化。自动标注需要注意的地方。",
    "ch2-5": "热力图可以高亮问题区域，但仍然需要用户自己设计解决方案。",
    "ch2-6": "Level 3：预测性可视化。展现不同行动的后果。",
    "ch2-7": "交互式模拟器让用户能够探索如果我这样做会发生什么的关系。",
    "ch2-8": "Level 4：规范性可视化。直接推荐最优行动方案。",
    "ch2-9": "AI驱动的推荐系统，决策者只需要确认或微调，大幅缩短决策时间。",
    "ch2-10": "层级越高，用户的认知负荷越低，决策速度越快。从60分钟缩短到5分钟，效率提升10倍以上。",

    "ch3-1": "因果关系图：最高效的决策可视化形式",
    "ch3-2": "贝叶斯网络展现变量之间的因果关系和概率依赖。节点代表变量，有向边代表因果影响。",
    "ch3-3": "数据流动显示信息如何在系统中传播和影响。",
    "ch3-4": "为什么因果图最有效？三大核心优势。",
    "ch3-5": "第一，直接映射人类的因果思维模式，减少认知转换。第二，支持反事实推理，可以切断因果链观察后果。第三，大幅减少推理步骤，从5步简化到2步，每步都可能出错的概率大幅降低。",

    "ch4-1": "案例研究：电商平台降价促销决策，三种可视化方案对比",
    "ch4-2": "方案A：传统描述性仪表盘。展示近30天销量趋势、各品类占比、竞争对手价格。",
    "ch4-3": "方案B：预测性交互模拟器。用户可以调整价格，实时看到预测的销量曲线和敏感性分析。",
    "ch4-4": "方案C：规范性AI推荐系统。直接显示推荐方案、历史效果分布和风险提示。",
    "ch4-5": "决策时间对比：方案A需要30到60分钟，方案B缩短到5到10分钟，方案C只需2到5分钟。效率提升10倍以上。",

    "ch5-1": "四阶段实施路线图：从基础到飞跃",
    "ch5-2": "阶段1：描述性基础。建立数据基础和基础图表库，需要1到3个月。",
    "ch5-3": "阶段2：诊断性增强。引入异常检测和智能标注，需要3到6个月。",
    "ch5-4": "阶段3：预测性突破。构建因果推断模型和交互模拟，需要6到12个月。",
    "ch5-5": "阶段4：规范性飞跃。整合优化算法和自动推荐系统，需要12到24个月。持续评估决策时间、质量和用户满意度。",

    "ch6-1": "前沿趋势：决策可视化的四大未来方向",
    "ch6-2": "第一，AI增强的自适应可视化。系统学习用户决策模式，自动调整展示内容。",
    "ch6-3": "第二，多模态决策支持。结合VR和AR技术，实现多维数据的空间化展示。",
    "ch6-4": "第三，协作式可视化。支持团队异步决策讨论和组织学习。第四，可解释AI的可视化。将黑盒模型的决策逻辑透明化展现。",

    "ch7-1": "最直接帮助决策的可视化：三大核心特征",
    "ch7-2": "第一，因果性：明确显示变量间的因果关系。第二，交互性：允许探索如果会怎样。第三，预测性：展现行动的后果。",
    "ch7-3": "黄金法则：可视化的价值等于缩短从看到信息到知道怎么做的距离。",
    "ch7-4": "贝叶斯网络、系统动力学图、交互式因果模拟是最佳实践。",

    "ending-1": "让每一个决策都有数据的支持，让每一个可视化都能指引行动。感谢观看。",
}

def generate_audio(text, filename, voice_name="zh-CN-XiaoxiaoNeural"):
    """
    使用 Azure TTS 生成音频文件

    Args:
        text: 要转换的文本
        filename: 输出文件名（不含路径）
        voice_name: 语音名称，默认使用晓晓
    """
    output_path = os.path.join(OUTPUT_DIR, filename)

    if os.path.exists(output_path):
        print(f"✓ 跳过（已存在）: {filename}")
        return True

    # 构建 SSML
    ssml = f"""<speak version='1.0' xml:lang='zh-CN'>
        <voice xml:lang='zh-CN' name='{voice_name}'>
            <prosody rate='0%' pitch='0%'>
                {text}
            </prosody>
        </voice>
    </speak>"""

    headers = {
        'Ocp-Apim-Subscription-Key': AZURE_KEY,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'NarrationGenerator'
    }

    try:
        req = request.Request(
            AZURE_ENDPOINT,
            data=ssml.encode('utf-8'),
            headers=headers,
            method='POST'
        )

        with request.urlopen(req) as response:
            audio_data = response.read()
            with open(output_path, 'wb') as f:
                f.write(audio_data)
            print(f"✓ 生成成功: {filename}")
            return True

    except HTTPError as e:
        print(f"✗ 生成失败: {filename} - 状态码: {e.code}")
        print(f"  错误信息: {e.read().decode('utf-8')}")
        return False
    except Exception as e:
        print(f"✗ 生成失败: {filename} - 错误: {str(e)}")
        return False

def main():
    """主函数"""
    print("=" * 60)
    print("批量生成旁白音频文件")
    print("=" * 60)
    print(f"Azure 区域: {AZURE_REGION}")
    print(f"输出目录: {OUTPUT_DIR}")
    print(f"总文件数: {len(NARRATION_SCRIPTS)}")
    print("=" * 60)
    print()

    Path(OUTPUT_DIR).mkdir(parents=True, exist_ok=True)

    success_count = 0
    fail_count = 0
    skip_count = 0

    for i, (filename_base, text) in enumerate(NARRATION_SCRIPTS.items(), 1):
        filename = f"{filename_base}.mp3"
        print(f"[{i}/{len(NARRATION_SCRIPTS)}] {filename}")
        print(f"    文本: {text[:50]}{'...' if len(text) > 50 else ''}")

        if os.path.exists(os.path.join(OUTPUT_DIR, filename)):
            skip_count += 1
            print(f"    ✓ 已存在，跳过")
        else:
            result = generate_audio(text, filename)
            if result:
                success_count += 1
            else:
                fail_count += 1

        print()

    print("=" * 60)
    print("生成完成！")
    print("=" * 60)
    print(f"✓ 成功: {success_count} 个文件")
    print(f"⊘ 跳过: {skip_count} 个文件（已存在）")
    print(f"✗ 失败: {fail_count} 个文件")
    print(f"总计: {len(NARRATION_SCRIPTS)} 个文件")
    print("=" * 60)

    if fail_count == 0:
        print("\n🎉 所有旁白音频生成成功！")
        print(f"\n音频文件位置: {OUTPUT_DIR}/")
        print("\n下一步：运行 npm run dev 预览视频效果")
    else:
        print(f"\n⚠️ 有 {fail_count} 个文件生成失败，请检查错误信息")

if __name__ == "__main__":
    main()
