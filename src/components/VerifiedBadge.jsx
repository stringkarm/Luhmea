import React from 'react';
import { BadgeCheck } from 'lucide-react';

export function formatCount(n) {
  const num = Number(n) || 0;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 1)}M`;
  if (num >= 10_000) return `${Math.round(num / 1000)}K`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return String(num);
}

export default function VerifiedBadge({ user, className = 'h-4 w-4' }) {
  if (!user?.verified) return null;
  return (
    <BadgeCheck
      className={`inline-block shrink-0 fill-sky-500 text-white ${className}`}
      aria-label="Verified"
      title="Verified"
    />
  );
}
