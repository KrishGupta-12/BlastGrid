import type { SVGProps } from 'react';
import { VenetianMask } from 'lucide-react';

export function PlayerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="currentColor" {...props}>
      <path d="M7 1L9 1L9 4L12 4L12 6L9 6L9 9L7 9L7 6L4 6L4 4L7 4L7 1Z" />
      <path d="M7 9H9V12H12V14H9V15H7V14H4V12H7V9Z" />
    </svg>
  );
}

export function EnemyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <VenetianMask {...props} />
  );
}
