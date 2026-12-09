'use client';

import { useInquiry } from '@/lib/context';
import { Icon } from './ui';

export function RequestButton({ service, message, label, variant = 'primary' }: { service: string; message?: string; label: string; variant?: 'primary' | 'chrome' | 'ghost' }) {
  const { request } = useInquiry();
  return (
    <button className={`btn btn-${variant}`} onClick={() => request({ service, message })}>
      {label} <Icon name="arrow" size={16} />
    </button>
  );
}
