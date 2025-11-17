import { BookOpen, Sparkles, Network, Zap, X } from 'lucide-react';
import { useAppStore } from '../stores/appStore';
import { SAMPLE_STORY } from '../utils/sampleData';

interface WelcomeScreenProps {
  onClose: () => void;
}

export function WelcomeScreen({ onClose }: WelcomeScreenProps) {
  const { setStoryText } = useAppStore();

  const handleLoadSample = () => {
    setStoryText(SAMPLE_STORY);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900/95 via-purple-900/95 to-slate-900/95 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-white/20">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        <div className="p-10">
          {/* Header with gradient text */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 rounded-2xl mb-6 shadow-lg shadow-purple-500/30 animate-in zoom-in duration-500">
              <BookOpen className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 via-purple-900 to-gray-900 bg-clip-text text-transparent mb-3">
              Story Flowchart
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Transform narratives with AI-powered visual storytelling
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 gap-4 mb-10">
            {[
              {
                icon: Sparkles,
                title: 'AI Analysis',
                description: 'Extract characters, relationships, and plot points automatically',
                gradient: 'from-violet-500 to-purple-500',
              },
              {
                icon: Network,
                title: 'Visual Editing',
                description: 'Intuitive flowchart with drag-and-drop interactions',
                gradient: 'from-purple-500 to-fuchsia-500',
              },
              {
                icon: Zap,
                title: 'Smart Rewriting',
                description: 'AI adapts your story while preserving your unique voice',
                gradient: 'from-fuchsia-500 to-pink-500',
              },
              {
                icon: BookOpen,
                title: 'Unlimited Scale',
                description: 'Handle everything from flash fiction to full novels',
                gradient: 'from-pink-500 to-rose-500',
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="group relative p-6 rounded-2xl bg-gradient-to-br from-white to-gray-50 hover:shadow-lg hover:shadow-purple-500/10 transition-all duration-300 border border-gray-100"
              >
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.gradient} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 text-lg">{feature.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          {/* Quick Start Steps */}
          <div className="relative p-8 rounded-2xl bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 mb-8 overflow-hidden border border-purple-100">
            {/* Decorative blur elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-400/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-400/20 rounded-full blur-3xl" />

            <div className="relative">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="text-2xl">🚀</span>
                Quick Start
              </h2>
              <div className="space-y-3">
                {[
                  'Set up AI provider in Settings',
                  'Load sample or paste your story',
                  'Generate interactive flowchart',
                  'Edit connections visually',
                  'Rewrite with AI magic',
                ].map((step, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-gray-700">
                    <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 text-white text-sm font-semibold flex items-center justify-center shadow-md">
                      {idx + 1}
                    </div>
                    <span className="text-sm font-medium">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleLoadSample}
              className="group relative flex-1 flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white rounded-xl font-semibold transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/50 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              <span>Try Sample Story</span>
              <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-8 py-4 bg-white text-gray-700 rounded-xl font-semibold border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              Start Fresh
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
