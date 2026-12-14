/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, FileMusic, Copy, Check, Terminal, Play, Settings } from 'lucide-react';
import { generateBlenderScript } from './utils/blenderScriptGenerator';

export default function App() {
  const [script, setScript] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.mid') && !file.name.endsWith('.midi')) {
      alert('请上传 MIDI 文件 (.mid 或 .midi)');
      return;
    }

    setFileName(file.name);
    const arrayBuffer = await file.arrayBuffer();
    const generatedScript = generateBlenderScript(arrayBuffer);
    setScript(generatedScript);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const copyToClipboard = () => {
    if (script) {
      navigator.clipboard.writeText(script);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans p-8 selection:bg-emerald-500/30">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-4"
          >
            <Settings className="w-3 h-3" />
            Blender 4.0+ 自动化工作流
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl font-bold tracking-tight mb-4 bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent"
          >
            音乐可视化自动化
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-zinc-400 text-lg"
          >
            上传 MIDI 文件，获取一键生成的 Blender 动画脚本
          </motion.p>
        </header>

        <main className="grid gap-8">
          {/* Upload Area */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={`relative group cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-300 p-12 text-center
              ${isDragging ? 'border-emerald-500 bg-emerald-500/5' : 'border-zinc-800 hover:border-zinc-700 bg-zinc-900/50'}`}
          >
            <input
              type="file"
              accept=".mid,.midi"
              onChange={onFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <div className="flex flex-col items-center gap-4">
              <div className={`p-4 rounded-2xl transition-colors duration-300 ${isDragging ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-400 group-hover:text-white'}`}>
                {fileName ? <FileMusic className="w-8 h-8" /> : <Upload className="w-8 h-8" />}
              </div>
              <div>
                <p className="text-xl font-medium mb-1">
                  {fileName ? fileName : '拖拽 MIDI 文件到此处'}
                </p>
                <p className="text-zinc-500 text-sm">支持 .mid, .midi 格式</p>
              </div>
            </div>
          </motion.div>

          {/* Script Output */}
          <AnimatePresence>
            {script && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="rounded-3xl bg-zinc-900 border border-zinc-800 overflow-hidden"
              >
                <div className="flex items-center justify-between px-6 py-4 border-bottom border-zinc-800 bg-zinc-900/50">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Terminal className="w-4 h-4" />
                    <span className="text-sm font-mono">blender_script.py</span>
                  </div>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-sm font-bold transition-all active:scale-95"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? '已复制' : '复制代码'}
                  </button>
                </div>
                <div className="p-6 max-h-[400px] overflow-auto bg-black/50">
                  <pre className="text-emerald-500/90 font-mono text-sm leading-relaxed">
                    {script}
                  </pre>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Instructions */}
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Play, title: "1. 复制脚本", desc: "上传文件后，点击上方的“复制代码”按钮。" },
              { icon: Terminal, title: "2. 粘贴到 Blender", desc: "打开 Blender，切换到 Scripting 标签页，新建一个文本文件并粘贴。" },
              { icon: Check, title: "3. 运行并查看", desc: "点击“Run Script”，动画将自动生成在场景中。" }
            ].map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="p-6 rounded-2xl bg-zinc-900/30 border border-zinc-800/50 hover:border-zinc-700 transition-colors"
              >
                <step.icon className="w-6 h-6 text-emerald-500 mb-4" />
                <h3 className="font-bold mb-2">{step.title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </main>

        {/* Footer */}
        <footer className="mt-20 text-center text-zinc-600 text-sm">
          <p>© 2024 Blender 自动化工具 · 专为 Blender 4.0+ 优化</p>
        </footer>
      </div>
    </div>
  );
}
