'use client';

import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export default function Toast({ toasts, onDismiss }: ToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full font-mono">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className={`p-3.5 border rounded-md pixel-shadow flex items-start gap-3 transition-all animate-in slide-in-from-right-4 ${
              isSuccess
                ? 'bg-white border-black-primary text-black-primary'
                : isError
                ? 'bg-pink-200 border-red-500 text-red-500'
                : 'bg-white border-black-primary text-black-primary'
            }`}
          >
            {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
            {isError && <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />}
            {!isSuccess && !isError && <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />}

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs uppercase tracking-wide">
                  {toast.title}
                </span>
                <button
                  type="button"
                  onClick={() => onDismiss(toast.id)}
                  className="text-black-secondary hover:text-black-primary cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {toast.message && (
                <p className="text-[11px] mt-0.5 text-black-secondary leading-tight">
                  {toast.message}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
