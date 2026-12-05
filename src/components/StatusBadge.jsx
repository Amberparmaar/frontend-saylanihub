import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  SearchCheck,
  Wrench,
  Send,
} from 'lucide-react';

const STATUS_MAP = {
  Pending: {
    icon: Clock,
    classes: 'text-amber-700 bg-amber-50/80 border-amber-200/80',
  },
  Submitted: {
    icon: Send,
    classes: 'text-[#0057a8] bg-blue-50/80 border-blue-200/80',
  },
  'In Progress': {
    icon: Wrench,
    classes: 'text-amber-700 bg-amber-50/80 border-amber-200/80',
  },
  Found: {
    icon: CheckCircle2,
    classes: 'text-[#4e8a24] bg-emerald-50/80 border-emerald-200/80',
  },
  Resolved: {
    icon: CheckCircle2,
    classes: 'text-[#4e8a24] bg-emerald-50/80 border-emerald-200/80',
  },
  Approved: {
    icon: CheckCircle2,
    classes: 'text-[#4e8a24] bg-emerald-50/80 border-emerald-200/80',
  },
  Completed: {
    icon: CheckCircle2,
    classes: 'text-[#0057a8] bg-blue-50/80 border-blue-200/80',
  },
  Lost: {
    icon: AlertTriangle,
    classes: 'text-rose-700 bg-rose-50/80 border-rose-200/80',
  },
  High: {
    icon: AlertTriangle,
    classes: 'text-rose-700 bg-rose-50/80 border-rose-200/80',
  },
  Medium: {
    icon: Clock,
    classes: 'text-amber-700 bg-amber-50/80 border-amber-200/80',
  },
  Low: {
    icon: SearchCheck,
    classes: 'text-slate-600 bg-slate-100 border-slate-200',
  },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_MAP[status] || {
    icon: Clock,
    classes: 'text-slate-700 bg-slate-100 border-slate-200',
  };
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${cfg.classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
