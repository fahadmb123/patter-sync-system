import type { ReactNode } from 'react';

export type ContainerWidth = 'wide' | 'preview';

interface ContainerProps {
  width?: ContainerWidth;
  className?: string;
  children: ReactNode;
}

const WIDTH_CLASSES: Record<ContainerWidth, string> = {
  wide: 'max-w-[1440px] 2xl:max-w-[1640px] px-4 sm:px-6 lg:px-10 2xl:px-16',
  preview: 'max-w-5xl 2xl:max-w-6xl',
};

export function Container({
  width = 'wide',
  className = '',
  children,
}: ContainerProps) {
  return (
    <div className={`w-full mx-auto ${WIDTH_CLASSES[width]} ${className}`.trim()}>
      {children}
    </div>
  );
}
