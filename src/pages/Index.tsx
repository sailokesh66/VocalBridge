import { Link } from 'react-router-dom';
import { Mic, Type, FileText, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';

const features = [
  {
    icon: Mic,
    title: 'Voice Translation',
    description: 'Record or upload audio, transcribe with AI, and translate to 20+ languages with natural voice output.',
    href: '/voice',
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    icon: Type,
    title: 'Text Translation',
    description: 'Type or paste text, auto-detect the language, and get instant translations with text-to-speech.',
    href: '/text',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: FileText,
    title: 'Document Translation',
    description: 'Upload PDF, DOCX, or TXT files and translate entire documents with side-by-side view.',
    href: '/document',
    gradient: 'from-emerald-500 to-teal-500',
  },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const Index = () => {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <Header />

      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 -left-32 w-96 h-96 rounded-full bg-primary/10 blur-3xl animate-float" />
        <div className="absolute bottom-20 -right-32 w-96 h-96 rounded-full bg-accent/10 blur-3xl animate-float-delayed" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl animate-pulse-glow" />
      </div>

      <main className="relative pt-32 pb-20 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm font-medium text-muted-foreground mb-6">
            <span className="w-2 h-2 rounded-full gradient-primary animate-pulse" />
            AI-Powered Multilingual Translation
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Break Language{' '}
            <span className="gradient-text">Barriers</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Translate voice, text, and documents across 130+ languages with AI-powered precision
            and natural-sounding speech output.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto"
        >
          {features.map((feature) => (
            <motion.div key={feature.title} variants={item}>
              <Link
                to={feature.href}
                className="group block p-6 rounded-2xl glass hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm mb-4">{feature.description}</p>
                <div className="flex items-center gap-1 text-sm font-medium text-primary">
                  Get started <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* Language cloud */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-20 text-center"
        >
          <p className="text-sm text-muted-foreground mb-4">Supporting 130 languages</p>
          <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto">
            {['🇬🇧 English', '🇪🇸 Spanish', '🇫🇷 French', '🇩🇪 German', '🇨🇳 Chinese', '🇯🇵 Japanese', '🇰🇷 Korean', '🇸🇦 Arabic', '🇮🇳 Hindi', '🇷🇺 Russian', '🇵🇹 Portuguese', '🇮🇹 Italian'].map(lang => (
              <span key={lang} className="px-3 py-1 rounded-full glass text-xs font-medium text-muted-foreground">
                {lang}
              </span>
            ))}
            <span className="px-3 py-1 rounded-full glass text-xs font-medium text-muted-foreground">
              and more
            </span>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Index;
