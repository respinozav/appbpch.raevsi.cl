import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false }) => {
  const { isDark, toggleTheme } = useTheme();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro verde azul'}
      title={isDark ? 'Modo Oscuro Verde-Azul activo (clic para modo claro)' : 'Modo Claro activo (clic para modo oscuro verde-azul)'}
      onClick={handleClick}
      className={`group inline-flex items-center gap-2 rounded-xl border transition-all duration-300 cursor-pointer select-none active:scale-95 ${
        compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
      } ${
        isDark
          ? 'bg-[#0F2B34] border-[#1E4A56] text-[#6EE7B7] hover:bg-[#143742] shadow-xs shadow-[#2DD4BF]/10'
          : 'bg-[#F7FAF7] border-[#E5ECE6] text-neutral-600 hover:bg-[#EEF6F0] hover:text-[#0D3B22]'
      }`}
    >
      <span className="relative w-3.5 h-3.5 flex items-center justify-center shrink-0">
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span
              key="moon"
              initial={{ rotate: -65, scale: 0.5, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: 65, scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center"
            >
              <Moon className="w-3.5 h-3.5 text-[#2DD4BF]" />
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              initial={{ rotate: 65, scale: 0.5, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: -65, scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center"
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      {!compact && (
        <span className="font-semibold tracking-tight transition-colors duration-200">
          {isDark ? 'Oscuro' : 'Claro'}
        </span>
      )}

      {/* ON / OFF Switch Track */}
      <span
        className={`relative inline-flex items-center w-10 h-5 rounded-full transition-colors duration-300 border ${
          isDark
            ? 'bg-gradient-to-r from-[#0F766E] to-[#10B981] border-[#2DD4BF]/60 shadow-[0_0_10px_rgba(45,212,191,0.35)]'
            : 'bg-neutral-200 border-neutral-300'
        }`}
      >
        <span
          className={`absolute text-[8px] font-mono font-extrabold tracking-tight transition-opacity duration-200 ${
            isDark
              ? 'left-1.5 text-white opacity-100'
              : 'right-1 text-neutral-600 opacity-100'
          }`}
        >
          {isDark ? 'ON' : 'OFF'}
        </span>
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 520, damping: 32 }}
          className={`inline-block w-3.5 h-3.5 rounded-full bg-white shadow-sm ${
            isDark ? 'translate-x-[22px]' : 'translate-x-[3px]'
          }`}
        />
      </span>
    </button>
  );
};
