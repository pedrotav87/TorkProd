import React from 'react';
import { X } from 'lucide-react';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
  <div className={`bg-tork-card border border-white/5 rounded-xl overflow-hidden ${className || ''}`} {...props}>
    {children}
  </div>
);

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'outline' | 'default' | 'ghost' | 'icon' | 'link', size?: 'sm' | 'default' | 'icon' }> = ({ className, variant = 'default', size = 'default', children, ...props }) => {
  const baseStyles = "rounded-lg font-medium transition-all disabled:opacity-50 flex items-center justify-center";
  
  const variants = {
    default: "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-900/20",
    outline: "border border-white/10 hover:bg-white/5 text-tork-textMuted hover:text-white",
    ghost: "bg-transparent hover:bg-white/5 text-tork-textMuted hover:text-white",
    icon: "bg-transparent hover:bg-white/10 text-white",
    link: "bg-transparent underline-offset-4 hover:underline text-tork-accentBlue"
  };

  const sizes = {
    default: "px-4 py-2",
    sm: "px-3 py-1.5 text-xs",
    icon: "p-2 w-10 h-10"
  };
  
  const finalSize = size === 'icon' ? sizes.icon : sizes[size] || sizes.default;

  return (
    <button className={`${baseStyles} ${variants[variant]} ${finalSize} ${className || ''}`} {...props}>
      {children}
    </button>
  );
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input 
    className={`w-full bg-[#0B0E14] border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className || ''}`} 
    {...props} 
  />
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className, ...props }) => (
  <textarea 
    className={`w-full bg-[#0B0E14] border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className || ''}`} 
    {...props} 
  />
);

export const Label: React.FC<React.LabelHTMLAttributes<HTMLLabelElement>> = ({ className, children, ...props }) => (
  <label className={`block text-xs font-medium text-tork-textMuted mb-2 ${className || ''}`} {...props}>
    {children}
  </label>
);

export const Badge: React.FC<React.HTMLAttributes<HTMLSpanElement> & { variant?: 'outline' | 'default' }> = ({ className, variant = 'default', children, ...props }) => {
  const baseStyles = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";
  const variants = {
    default: "border-transparent bg-tork-accentBlue/20 text-tork-accentBlue",
    outline: "text-tork-textMuted border border-white/20"
  };
  return (
    <span className={`${baseStyles} ${variants[variant]} ${className || ''}`} {...props}>
      {children}
    </span>
  );
};

export const SelectNative: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { options: {label: string, value: string}[] }> = ({ className, options, ...props }) => (
  <div className="relative">
    <select 
      className={`w-full appearance-none bg-[#0B0E14] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-amber-500/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className || ''}`}
      {...props}
    >
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-tork-textMuted">
      <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
    </div>
  </div>
);

export const Checkbox: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input 
    type="checkbox" 
    className={`w-4 h-4 rounded border-gray-600 text-tork-accentBlue focus:ring-tork-accentBlue bg-[#0B0E14] border-white/20 accent-tork-accentBlue ${className || ''}`}
    {...props}
  />
);

export const Slider: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input 
    type="range" 
    className={`w-full h-2 bg-[#1E2532] rounded-lg appearance-none cursor-pointer accent-tork-accentBlue ${className || ''}`}
    {...props}
  />
);

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  title: React.ReactNode;
  className?: string;
}

export const Modal: React.FC<ModalProps> = ({ open, onOpenChange, children, title, className }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`bg-tork-card w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-200 custom-scrollbar ${className || 'max-w-md'}`}>
        <div className="p-4 border-b border-white/10 flex justify-between items-center sticky top-0 bg-tork-card z-10">
          <div className="font-bold text-white tracking-wide text-lg flex items-center gap-2">
            {title}
          </div>
          <button onClick={() => onOpenChange(false)} className="text-tork-textMuted hover:text-white">
            <X size={20} />
          </button>
        </div>
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  );
};

export const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
      active 
        ? 'border-tork-accentBlue text-white' 
        : 'border-transparent text-tork-textMuted hover:text-gray-300'
    }`}
  >
    {children}
  </button>
);
