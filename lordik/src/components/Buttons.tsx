import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';

type BtnProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'> & {
  children: ReactNode;
};

const press = { scale: 0.96 };

export function PrimaryButton({ children, className = '', ...p }: BtnProps) {
  return (
    <motion.button
      whileTap={press}
      className={`flex h-[60px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-ink px-5 text-[16.5px] font-bold text-white shadow-[0_14px_28px_-14px_rgba(42,38,49,0.7)] transition-opacity disabled:opacity-50 ${className}`}
      {...p}
    >
      {children}
    </motion.button>
  );
}

export function SoftButton({ children, className = '', ...p }: BtnProps) {
  return (
    <motion.button
      whileTap={press}
      className={`flex h-12 items-center justify-center gap-2 rounded-full bg-white/80 px-5 text-[15px] font-bold text-ink ring-1 ring-black/[0.06] backdrop-blur transition-opacity disabled:opacity-40 ${className}`}
      {...p}
    >
      {children}
    </motion.button>
  );
}

export function RoundButton({
  children,
  className = '',
  label,
  ...p
}: BtnProps & { label: string }) {
  return (
    <motion.button
      whileTap={press}
      aria-label={label}
      title={label}
      className={`grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full bg-white text-ink shadow-[0_8px_18px_-10px_rgba(60,40,20,0.45)] ring-1 ring-black/[0.05] transition-opacity disabled:opacity-35 ${className}`}
      {...p}
    >
      {children}
    </motion.button>
  );
}
