import React, { useState, useRef, useEffect } from 'react';
import { Type, Check, ChevronDown } from 'lucide-react';

export type FontOptionId =
  | 'inter'
  | 'dm-sans'
  | 'source-sans'
  | 'manrope'
  | 'fraunces-inter'
  | 'jakarta';

export type FontSizeOptionId = 'standard' | 'comfortable' | 'large';

export interface FontOption {
  id: FontOptionId;
  name: string;
  tagline: string;
  headingFont: string;
  bodyFont: string;
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: 'inter',
    name: 'Inter',
    tagline: 'Crisp, ultra-clear & sharp for tables',
    headingFont: "'Inter', system-ui, sans-serif",
    bodyFont: "'Inter', system-ui, sans-serif",
  },
  {
    id: 'dm-sans',
    name: 'DM Sans',
    tagline: 'Modern, warm & clean geometric',
    headingFont: "'DM Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
  },
  {
    id: 'source-sans',
    name: 'Source Sans 3',
    tagline: 'Effortless long-form readability',
    headingFont: "'Source Sans 3', system-ui, sans-serif",
    bodyFont: "'Source Sans 3', system-ui, sans-serif",
  },
  {
    id: 'manrope',
    name: 'Manrope',
    tagline: 'Sleek, balanced & contemporary',
    headingFont: "'Manrope', system-ui, sans-serif",
    bodyFont: "'Manrope', system-ui, sans-serif",
  },
  {
    id: 'fraunces-inter',
    name: 'Fraunces + Inter',
    tagline: 'Refined serif headings, clear body',
    headingFont: "'Fraunces', Georgia, serif",
    bodyFont: "'Inter', system-ui, sans-serif",
  },
  {
    id: 'jakarta',
    name: 'Plus Jakarta Sans',
    tagline: 'Previous default font',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
];

export const FONT_SIZE_OPTIONS: { id: FontSizeOptionId; label: string }[] = [
  { id: 'standard', label: 'Standard' },
  { id: 'comfortable', label: 'Comfortable' },
  { id: 'large', label: 'Large' },
];

interface FontSwitcherProps {
  selectedFont: FontOptionId;
  onSelectFont: (font: FontOptionId) => void;
  selectedSize: FontSizeOptionId;
  onSelectSize: (size: FontSizeOptionId) => void;
}

export function FontSwitcher({
  selectedFont,
  onSelectFont,
  selectedSize,
  onSelectSize,
}: FontSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentFontObj = FONT_OPTIONS.find((f) => f.id === selectedFont) || FONT_OPTIONS[0];

  return (
    <div className="relative shrink-0" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#EFE0D6] bg-white hover:bg-[#FFF7F2] text-[12.5px] font-semibold text-stone-800 cursor-pointer whitespace-nowrap transition-colors"
        title="Try different font styles and reading sizes"
      >
        <Type className="w-3.5 h-3.5 text-[#C2410C]" />
        <span className="hidden sm:inline">{currentFontObj.name}</span>
        <ChevronDown
          className={`w-3 h-3 text-stone-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-72 bg-white rounded-xl shadow-xl border border-stone-200 p-2.5 z-50 space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 px-1">
            Font Style Preview
          </div>

          <div className="space-y-1">
            {FONT_OPTIONS.map((opt) => {
              const isSelected = opt.id === selectedFont;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectFont(opt.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#FFF1EE] border-[#EAB1A8] text-stone-950'
                      : 'bg-white border-transparent hover:bg-[#FFF8F6] text-stone-800'
                  }`}
                >
                  <div className="min-w-0">
                    <div
                      className="text-[14px] font-semibold leading-tight text-stone-950 truncate"
                      style={{ fontFamily: opt.headingFont }}
                    >
                      {opt.name}
                    </div>
                    <div
                      className="text-[11.5px] text-stone-600 leading-tight mt-0.5 truncate"
                      style={{ fontFamily: opt.bodyFont }}
                    >
                      {opt.tagline}
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#9E2A33] shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-stone-100 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 px-1">
              Text Size
            </div>
            <div className="grid grid-cols-3 gap-1">
              {FONT_SIZE_OPTIONS.map((sz) => {
                const isSelected = sz.id === selectedSize;
                return (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => onSelectSize(sz.id)}
                    className={`px-2 py-1.5 rounded-md text-[12px] font-semibold border cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    {sz.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
