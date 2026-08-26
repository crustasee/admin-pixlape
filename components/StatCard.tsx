'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  accentColor?: string;
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendUp = true,
}: StatCardProps) {
  return (
    <div className="bg-green-200 border border-black-primary rounded-md p-3 flex flex-col justify-between font-mono hover:-translate-y-0.5 transition-transform">
      <div className="flex items-start justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-black-secondary">
          {title}
        </span>
        {Icon && (
          <div className="p-1.5 bg-surface border border-green-500 rounded">
            <Icon className="w-6 h-6 text-green-600" />
          </div>
        )}
      </div>

      <div className="my-2">
        <span className="text-2xl lg:text-3xl font-black font-pixel text-green-500">
          {value}
        </span>
      </div>

      <div className="flex items-center justify-between text-[11px] text-black-secondary border-t border-black-secondary pt-2 mt-1">
        <span>{subtitle || 'Status: Normal'}</span>
        {trend && (
          <span
            className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
              trendUp
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'bg-rose-100 text-rose-800 border border-rose-300'
            }`}
          >
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
