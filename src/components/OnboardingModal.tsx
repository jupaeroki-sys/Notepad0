import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileEdit, FolderKanban, WifiOff, ArrowRight, Check, Sparkles, X } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
}

const STEPS = [
  {
    icon: FileEdit,
    iconColor: 'from-blue-500 to-indigo-600',
    title: 'Create & Capture Ideas',
    description:
      'Write rich notes and interactive checklists with instant auto-saving, color tags, and word counters. Never lose a thought.',
    tip: 'Switch between standard note and checklist mode anytime in the editor.',
  },
  {
    icon: FolderKanban,
    iconColor: 'from-amber-500 to-rose-500',
    title: 'Organize Effortlessly',
    description:
      'Pin critical notes to the top, tag items with custom colored chips, archive completed projects, or quickly find anything with instant local search.',
    tip: 'Filter notes by tags right from the top bar.',
  },
  {
    icon: WifiOff,
    iconColor: 'from-emerald-500 to-teal-600',
    title: '100% Offline & Private',
    description:
      'All your notes stay exclusively on your Android device. Zero cloud dependencies, zero telemetry, lightning-fast response times.',
    tip: 'Easily export complete JSON backups anytime from Settings.',
  },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const current = STEPS[currentStep];
  const IconComponent = current.icon;

  return (
    <div id="noteflow_onboarding_root" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs select-none">
      <div className="w-full max-w-md bg-white dark:bg-[#1A1D26] text-gray-900 dark:text-white rounded-[32px] shadow-2xl border border-gray-200/80 dark:border-gray-800 p-6 sm:p-8 flex flex-col justify-between min-h-[460px] animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header with Skip */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Welcome to NoteFlow</span>
          </div>
          <button
            id="onboarding_skip_btn"
            onClick={onComplete}
            className="text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-gray-200 px-2.5 py-1 rounded-xl transition-colors"
          >
            Skip
          </button>
        </div>

        {/* Step Visual and Content */}
        <div className="my-auto py-6 text-center flex flex-col items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center"
            >
              {/* Icon Container */}
              <div
                className={`w-20 h-20 rounded-[28px] bg-gradient-to-tr ${current.iconColor} text-white flex items-center justify-center shadow-xl shadow-indigo-500/20 mb-6`}
              >
                <IconComponent className="w-9 h-9" />
              </div>

              {/* Title & Description */}
              <h3 className="text-xl sm:text-2xl font-bold mb-3 tracking-tight text-gray-900 dark:text-white">
                {current.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed max-w-sm mb-4 font-normal">
                {current.description}
              </p>

              {/* Helpful Tip */}
              <div className="px-4 py-2.5 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200/80 dark:border-gray-700/60 text-xs text-gray-600 dark:text-gray-400 max-w-xs font-medium">
                💡 <span className="font-semibold text-gray-800 dark:text-gray-200">{current.tip}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Pagination Dots & Next Button */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200/80 dark:border-gray-800">
          {/* Step indicators */}
          <div className="flex items-center gap-1.5">
            {STEPS.map((_, idx) => (
              <span
                key={idx}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentStep
                    ? 'w-6 bg-indigo-600 dark:bg-indigo-500'
                    : 'w-2 bg-gray-300 dark:bg-gray-700'
                }`}
              />
            ))}
          </div>

          {/* Action Button */}
          <button
            id="onboarding_next_btn"
            onClick={handleNext}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-sm font-bold shadow-md shadow-indigo-600/30 transition-all"
          >
            <span>{currentStep === STEPS.length - 1 ? 'Get Started' : 'Next'}</span>
            {currentStep === STEPS.length - 1 ? (
              <Check className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
