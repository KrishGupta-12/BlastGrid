import type { SVGProps } from 'react';

export function BombPixelIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" {...props}>
      <path d="M6 0H10V1H11V2H12V3H13V4H14V6H15V10H14V12H13V13H12V14H11V15H10V16H6V15H5V14H4V13H3V12H2V10H1V6H2V4H3V3H4V2H5V1H6V0ZM7 2H9V3H8V4H7V2Z" />
      <path d="M7 1H9V2H7V1Z" fill="white" />
    </svg>
  );
}

export function ExplosionPixelIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" {...props}>
      <path fillRule="evenodd" clipRule="evenodd" d="M6 0H10V2H12V3H13V4H14V6H16V10H14V12H13V13H12V14H10V16H6V14H4V13H3V12H2V10H0V6H2V4H3V3H4V2H6V0ZM8 4H10V6H12V7H13V9H12V10H10V12H8V10H6V9H5V7H6V6H8V4Z" />
      <path d="M8 7H10V9H8V7Z" fill="#FFF200"/>
      <path d="M6 7H8V9H6V7Z" fill="#FFCB05"/>
      <path d="M10 7H11V9H10V7Z" fill="#FFCB05"/>
      <path d="M8 5H10V7H8V5Z" fill="#FFCB05"/>
      <path d="M8 9H10V11H8V9Z" fill="#FFCB05"/>
    </svg>
  );
}


export function SoftObstacleIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 10 10" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M0 0H2V2H0V0ZM2 2H4V4H2V2ZM4 0H6V2H4V0ZM0 4H2V6H0V4ZM6 2H8V4H6V2ZM8 0H10V2H8V0ZM4 4H6V6H4V4ZM2 6H4V8H2V6ZM0 8H2V10H0V8ZM6 6H8V8H6V6ZM4 8H6V10H4V8ZM8 8H10V10H8V8Z" fill="#A16207"/>
            <path d="M2 0H4V2H2V0ZM0 2H2V4H0V2ZM4 2H6V4H4V2ZM2 4H4V6H2V4ZM6 4H8V6H6V4ZM4 6H6V8H4V6ZM8 2H10V4H8V2ZM6 0H8V2H6V0ZM8 4H10V6H8V4ZM2 8H4V10H2V8ZM6 8H8V10H6V8Z" fill="#CA8A04"/>
        </svg>
    )
}

export function HardObstacleIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 10 10" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M0 0H10V10H0V0Z" fill="#475569" />
            <path d="M0 0H5V1H0V0ZM6 0H10V1H6V0ZM0 2H1V3H0V2ZM2 2H3V3H2V2ZM4 2H5V3H4V2ZM6 2H7V3H6V2ZM8 2H9V3H8V2ZM1 4H2V5H1V4ZM3 4H4V5H3V4ZM5 4H6V5H5V4ZM7 4H8V5H7V4ZM9 4H10V5H9V4ZM0 6H1V7H0V6ZM2 6H3V7H2V6ZM4 6H5V7H4V6ZM6 6H7V7H6V6ZM8 6H9V7H8V6ZM1 8H2V9H1V8ZM3 8H4V9H3V8ZM5 8H6V9H5V8ZM7 8H8V9H7V8ZM9 8H10V9H9V8Z" fill="#64748B"/>
        </svg>
    )
}

export function PowerupBombRadiusIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M3 0H13V2H15V6H13V3H12V2H4V3H3V6H1V2H3V0Z" fill="hsl(var(--accent))"/>
      <path d="M3 16H13V14H15V10H13V13H12V14H4V13H3V10H1V14H3V16Z" fill="hsl(var(--accent))"/>
      <BombPixelIcon className="w-8 h-8" x="4" y="4" width="8" height="8" />
    </svg>
  );
}
export function PowerupSpeedIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="hsl(var(--accent))" {...props}>
        <path d="M2 2h2v12H2z" />
        <path d="M6 2h2v12H6z" />
        <path d="M12 2h2v12h-2z" />
    </svg>
  );
}

export function PlayerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="hsl(var(--primary))" {...props}>
      <path d="M6,6 V4 h4 v2 h2 v6 H4 V6 Z" />
      <path d="M6,12 v2 h4 v-2 z" />
      <path d="M6,4 h4 v2 h-4 z" fill="white" opacity="0.5" />
    </svg>
  );
}

export function EnemyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="#dc2626" {...props}>
      <path d="M3,13 V3 h10 v10 z M5,7 h2 v2 H5 Z m4,0 h2 v2 H9 Z" />
      <path d="M2,2 h2 v2 H2 Z m10,0 h2 v2 h-2 Z M2,12 h2 v2 H2 Z m10,0 h2 v2 h-2 Z" />
      <path d="M6,6 h4 v4 H6 Z" fill="white" />
    </svg>
  );
}
