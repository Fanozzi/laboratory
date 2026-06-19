import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';

type GlassPanelProps<T extends ElementType = 'div'> = {
  as?: T;
  className?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'className' | 'children'>;

export function GlassPanel<T extends ElementType = 'div'>({
  as,
  className = '',
  children,
  ...rest
}: GlassPanelProps<T>) {
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component className={`glass-panel ${className}`.trim()} {...rest}>
      {children}
    </Component>
  );
}
