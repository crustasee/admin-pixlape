'use client';

import React from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2, PlusCircle } from 'lucide-react';

interface SubmitButtonProps {
  label?: string;
  loadingLabel?: string;
  className?: string;
}

export function SubmitButton({
  label = 'COMMIT ASSET TO VAULT',
  loadingLabel = 'SAVING TO VAULT...',
  className = '',
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`relative inline-flex rounded-lg items-center justify-center gap-2 px-6 py-3 bg-green-400 text-black-primary border border-black-primary font-mono font-bold text-sm tracking-wider uppercase pixel-shadow-sm hover:bg-pink-300 hover:scale-96 hover:text-black-primary active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60 disabled:cursor-not-allowed transition-all ${className}`}
    >
      {pending ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span>{loadingLabel}</span>
        </>
      ) : (
        <>
          <PlusCircle className="w-4 h-4" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export default SubmitButton;