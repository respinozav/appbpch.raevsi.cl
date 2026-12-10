import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro verde azul'}
      title={isDark ? 'Modo Oscuro Verde-Azul activo (clic para modo claro)' : 'Modo Claro activo (clic para modo oscuro verde-azul)'}
      onClick={toggleTheme}
      className={`group inline-flex items-center gap-2 rounded-xl border transition-all duration-200 cursor-pointer select-none ${
        compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
      } ${
        isDark
          ? 'bg-[#0F2B34] border-[#1E4A56] text-[#6EE7B7] hover:bg-[#143742] shadow-xs'
          : 'bg-[#F7FAF7] border-[#E5ECE6] text-neutral-600 hover:bg-[#EEF6F0] hover:text-[#0D3B22]'
      }`}
    >
      {isDark ? (
        <Moon className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
      ) : (
        <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
      )}

      {!compact && (
        <span className="font-semibold tracking-tight">
          {isDark ? 'Oscuro' : 'Claro'}
        </span>
      )}

      {/* ON / OFF Switch Track */}
      <span
        className={`relative inline-flex items-center w-10 h-5 rounded-full transition-colors duration-200 border ${
          isDark
            ? 'bg-gradient-to-r from-[#0F766E] to-[#10B981] border-[#2DD4BF]/50'
            : 'bg-neutral-200 border-neutral-300'
        }`}
      >
        <span
          className={`absolute text-[8px] font-mono font-extrabold tracking-tight transition-opacity duration-150 ${
            isDark
              ? 'left-1.5 text-white opacity-100'
              : 'right-1 text-neutral-600 opacity-100'
          }`}
        >
          {isDark ? 'ON' : 'OFF'}
        </span>
        <span
          className={`inline-block w-3.5 h-3.5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${
            isDark ? 'translate-x-[22px]' : 'translate-x-[3px]'
          }`}
        />
      </span>
    </button>
  );
};
