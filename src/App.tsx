import { Player } from '@remotion/player';
import { VideoComposition } from './remotion/VideoComposition';

function App() {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-7xl">
        <h1 className="text-4xl font-bold text-white mb-4 text-center">
          可视化决策效能论 - 视频预览
        </h1>
        <p className="text-gray-300 mb-8 text-center text-lg">
          一个6分钟的动态信息图表视频，带完整中文旁白和背景音乐
        </p>

        <div className="bg-black rounded-lg overflow-hidden shadow-2xl">
          <Player
            component={VideoComposition}
            durationInFrames={363 * 60}
            compositionWidth={1920}
            compositionHeight={1080}
            fps={60}
            controls
            style={{
              width: '100%',
              aspectRatio: '16/9',
            }}
          />
        </div>

        <div className="mt-8 grid grid-cols-3 gap-6 text-white">
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-2">视频信息</h3>
            <p className="text-gray-300">时长: 6分钟 (360秒)</p>
            <p className="text-gray-300">分辨率: 1920x1080</p>
            <p className="text-gray-300">帧率: 60 FPS</p>
            <p className="text-green-400 text-sm mt-2">✓ 旁白音频已生成</p>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-2">章节结构</h3>
            <p className="text-gray-300 text-sm">开场 → 决策本质 → 效能金字塔</p>
            <p className="text-gray-300 text-sm">因果关系 → 案例研究 → 实施建议</p>
            <p className="text-gray-300 text-sm">前沿趋势 → 核心结论 → 片尾</p>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-2">技术特性</h3>
            <p className="text-gray-300 text-sm">动态信息图表风格</p>
            <p className="text-gray-300 text-sm">中文旁白字幕</p>
            <p className="text-gray-300 text-sm">程序化动画控制</p>
          </div>
        </div>

        <div className="mt-6 bg-red-900/30 border-2 border-red-500 rounded-lg p-6">
          <h3 className="text-2xl font-bold text-red-300 mb-3">🔇 当前状态：无音频</h3>
          <div className="bg-red-950/70 border border-red-700 rounded-lg p-4 mb-4">
            <p className="text-red-200 font-semibold text-lg mb-2">
              ⚠️ 视频当前没有旁白和背景音乐
            </p>
            <p className="text-gray-300 text-sm">
              这是正常的！音频文件需要您自己生成并添加到项目中。
            </p>
          </div>

          <h4 className="text-lg font-bold text-red-400 mb-3">⚡ 快速生成旁白（5分钟）</h4>
          <div className="bg-gray-900 rounded-lg p-4 mb-4">
            <p className="text-green-400 font-mono text-sm mb-2">在项目根目录运行：</p>
            <code className="block bg-black text-green-300 px-4 py-3 rounded font-mono text-sm">
              python3 generate_narration.py
            </code>
            <p className="text-gray-400 text-xs mt-2">
              ✓ 需要Azure TTS密钥（在.env文件中配置）<br/>
              ✓ 自动生成全部41个旁白音频文件<br/>
              ✓ 生成后刷新页面即可听到声音
            </p>
          </div>

          <h4 className="text-lg font-bold text-red-400 mb-3">📖 详细步骤</h4>
          <ol className="text-gray-300 space-y-2 mb-4 list-decimal list-inside">
            <li>打开 <code className="bg-gray-800 px-2 py-1 rounded text-yellow-300">NARRATION_GUIDE.md</code> 查看完整旁白脚本</li>
            <li>配置Azure TTS密钥到 <code className="bg-gray-800 px-2 py-1 rounded text-yellow-300">.env</code> 文件</li>
            <li>运行 <code className="bg-gray-800 px-2 py-1 rounded text-green-300">python3 generate_narration.py</code></li>
            <li>刷新浏览器，点击播放，即可听到旁白</li>
          </ol>

          <div className="bg-blue-950/50 border border-blue-700 rounded p-3">
            <p className="text-blue-300 text-sm font-semibold mb-1">💡 提示</p>
            <p className="text-gray-400 text-sm">
              generate_narration.py 脚本会自动读取旁白脚本，调用Azure TTS API，并将音频保存到正确位置。
              您只需要配置Azure密钥即可一键生成全部音频。
            </p>
          </div>
        </div>

        <div className="mt-6 bg-yellow-900/30 border border-yellow-600 rounded-lg p-6">
          <h3 className="text-xl font-bold text-yellow-400 mb-3">🎵 背景音乐（可选）</h3>
          <p className="text-gray-300 mb-3">
            背景音乐可增强视频氛围，需要添加音频文件到 <code className="bg-gray-800 px-2 py-1 rounded">public/audio/</code> 文件夹：
          </p>
          <ul className="text-gray-300 space-y-2 mb-3">
            <li>• <code className="bg-gray-800 px-2 py-1 rounded">opening.mp3</code> - 开场音乐（Epic/Cinematic风格）</li>
            <li>• <code className="bg-gray-800 px-2 py-1 rounded">chapters.mp3</code> - 章节音乐（Ambient/Corporate风格）</li>
            <li>• <code className="bg-gray-800 px-2 py-1 rounded">conclusion.mp3</code> - 结尾音乐（Uplifting风格）</li>
          </ul>
          <p className="text-gray-400 text-sm">
            详细的音乐推荐和免费资源请查看 <code className="bg-gray-800 px-2 py-1 rounded">AUDIO_GUIDE.md</code>
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
