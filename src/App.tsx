/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Download, Layout, Loader2, Plus, Trash2, Presentation } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import pptxgen from 'pptxgenjs';
import { generateSlides, PresentationData, Slide } from './services/gemini';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [presentation, setPresentation] = useState<PresentationData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const data = await generateSlides(topic);
      setPresentation(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  const downloadPPTX = () => {
    if (!presentation) return;

    const pres = new pptxgen();
    pres.title = presentation.title;

    // Title Slide
    const titleSlide = pres.addSlide();
    titleSlide.addText(presentation.title, {
      x: 1,
      y: 2,
      w: '80%',
      h: 1,
      fontSize: 44,
      bold: true,
      color: '363636',
      align: 'center',
    });

    // Content Slides
    presentation.slides.forEach((slide) => {
      const s = pres.addSlide();
      s.addText(slide.title, {
        x: 0.5,
        y: 0.5,
        w: '90%',
        h: 1,
        fontSize: 32,
        bold: true,
        color: '003366',
      });
      
      s.addText(slide.content.map(p => `• ${p}`).join('\n'), {
        x: 0.5,
        y: 1.5,
        w: '90%',
        h: 4,
        fontSize: 18,
        color: '363636',
        bullet: true,
      });
    });

    pres.writeFile({ fileName: `${presentation.title.replace(/\s+/g, '_')}.pptx` });
  };

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#1A1A1A] font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="border-b border-black/5 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
              <Presentation size={20} />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">Slayd Ustasi</h1>
          </div>
          {presentation && (
            <button
              onClick={downloadPPTX}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-all shadow-sm shadow-emerald-200"
            >
              <Download size={16} />
              PPTX Yuklash
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Hero / Input Section */}
        <section className="mb-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-balance">
              G'oyangizni bir zumda <span className="text-emerald-600 italic">prezentatsiyaga</span> aylantiring
            </h2>
            <p className="text-lg text-neutral-500 mb-8 max-w-2xl mx-auto">
              Mavzuni yozing, Gemini AI esa siz uchun mukammal slaydlar strukturasini va matnlarini tayyorlab beradi.
            </p>

            <form onSubmit={handleGenerate} className="max-w-xl mx-auto relative">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Masalan: O'zbekiston tarixi yoki Sun'iy intellekt kelajagi"
                className="w-full bg-white border border-black/10 rounded-2xl px-6 py-4 pr-32 shadow-xl shadow-black/5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-lg"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !topic.trim()}
                className="absolute right-2 top-2 bottom-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-neutral-300 text-white px-6 rounded-xl font-medium flex items-center gap-2 transition-all"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    <Sparkles size={18} />
                    Yaratish
                  </>
                )}
              </button>
            </form>
            {error && (
              <p className="mt-4 text-red-500 text-sm font-medium">{error}</p>
            )}
          </motion.div>
        </section>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {presentation ? (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between border-b border-black/5 pb-4">
                <h3 className="text-2xl font-bold tracking-tight">{presentation.title}</h3>
                <span className="text-sm font-mono text-neutral-400 uppercase tracking-widest">
                  {presentation.slides.length} Slayd
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {presentation.slides.map((slide, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="group bg-white border border-black/5 rounded-2xl p-8 shadow-sm hover:shadow-xl hover:shadow-black/5 transition-all relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-4 text-4xl font-bold text-neutral-50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {idx + 1}
                    </div>
                    <h4 className="text-xl font-bold mb-4 text-emerald-900 pr-8">{slide.title}</h4>
                    <ul className="space-y-3">
                      {slide.content.map((point, pIdx) => (
                        <li key={pIdx} className="flex gap-3 text-neutral-600 leading-relaxed">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : !loading && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 text-neutral-400 border-2 border-dashed border-black/5 rounded-3xl"
            >
              <Layout size={48} strokeWidth={1} className="mb-4" />
              <p className="text-lg">Hali hech narsa yaratilmadi. Yuqorida mavzuni yozing.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-black/5 text-center text-neutral-400 text-sm">
        <p>© {new Date().getFullYear()} Slayd Ustasi — Gemini AI tomonidan quvvatlanadi</p>
      </footer>
    </div>
  );
}
