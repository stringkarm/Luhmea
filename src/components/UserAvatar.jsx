import React from 'react';

export default function UserAvatar({ user, size = 'md', className = '' }) {
  const sizeClasses = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-lg',
    xl: 'h-24 w-24 text-2xl',
  };

  const dims = sizeClasses[size] || sizeClasses.md;

  if (user?.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.displayName || 'User'}
        className={`${dims} rounded-full object-cover ${className}`}
      />
    );
  }

  const name = user?.displayName || user?.username || 'U';
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <div
      className={`${dims} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-caramel to-espresso font-bold text-cream shadow-sm ${className}`}
      title={name}
    >
      {initials || 'U'}
    </div>
  );
}
