'use client';

import * as React from 'react';
import { useRender } from '@base-ui/react/use-render';

import { cn } from '../../lib/cn.js';

export interface CanvasRootProps extends Omit<useRender.ComponentProps<'div'>, 'className'> {
  className?: string;
}

export const CanvasRoot = React.forwardRef<HTMLDivElement, CanvasRootProps>(function CanvasRoot(
  { className, render, ...props },
  ref,
) {
  return useRender({
    defaultTagName: 'div',
    ref,
    render,
    props: {
      ...props,
      className: cn(
        'city-canvas bg-city-background text-city-foreground border-city-border rounded-city-lg relative isolate flex min-h-0 min-w-0 overflow-hidden border',
        className,
      ),
      'data-city-canvas': '',
    },
  });
});

CanvasRoot.displayName = 'Canvas.Root';

export interface CanvasViewportProps extends Omit<useRender.ComponentProps<'div'>, 'className'> {
  className?: string;
}

export const CanvasViewport = React.forwardRef<HTMLDivElement, CanvasViewportProps>(
  function CanvasViewport({ className, render, ...props }, ref) {
    return useRender({
      defaultTagName: 'div',
      ref,
      render,
      props: {
        ...props,
        className: cn('relative min-h-0 min-w-0 flex-1 overflow-hidden', className),
        'data-city-canvas-viewport': '',
      },
    });
  },
);

CanvasViewport.displayName = 'Canvas.Viewport';

export const CANVAS_GRIDS = ['dots', 'lines', 'none'] as const;
export type CanvasGrid = (typeof CANVAS_GRIDS)[number];

export interface CanvasBackgroundProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children'
> {
  grid?: CanvasGrid;
}

export const CanvasBackground = React.forwardRef<HTMLDivElement, CanvasBackgroundProps>(
  function CanvasBackground({ grid = 'dots', className, ...props }, ref) {
    return (
      <div
        {...props}
        ref={ref}
        aria-hidden="true"
        className={cn('city-canvas-background pointer-events-none absolute inset-0', className)}
        data-city-canvas-background=""
        data-grid={grid}
      />
    );
  },
);

CanvasBackground.displayName = 'Canvas.Background';

export const CANVAS_OVERLAY_POSITIONS = [
  'top-start',
  'top-center',
  'top-end',
  'bottom-start',
  'bottom-center',
  'bottom-end',
] as const;

export type CanvasOverlayPosition = (typeof CANVAS_OVERLAY_POSITIONS)[number];
export type CanvasOverlayOrientation = 'horizontal' | 'vertical';

const overlayPositions: Record<CanvasOverlayPosition, string> = {
  'top-start': 'start-3 top-3',
  'top-center': 'start-1/2 top-3 -translate-x-1/2 rtl:translate-x-1/2',
  'top-end': 'end-3 top-3',
  'bottom-start': 'start-3 bottom-3',
  'bottom-center': 'start-1/2 bottom-3 -translate-x-1/2 rtl:translate-x-1/2',
  'bottom-end': 'end-3 bottom-3',
};

export interface CanvasOverlayProps extends Omit<useRender.ComponentProps<'div'>, 'className'> {
  className?: string;
  position?: CanvasOverlayPosition;
  orientation?: CanvasOverlayOrientation;
}

export const CanvasOverlay = React.forwardRef<HTMLDivElement, CanvasOverlayProps>(
  function CanvasOverlay(
    { className, position = 'top-start', orientation = 'horizontal', render, ...props },
    ref,
  ) {
    return useRender({
      defaultTagName: 'div',
      ref,
      render,
      props: {
        ...props,
        className: cn(
          'absolute z-10 flex max-w-[calc(100%-1.5rem)]',
          orientation === 'vertical' ? 'flex-col' : 'flex-row',
          overlayPositions[position],
          className,
        ),
        'data-city-canvas-overlay': '',
        'data-position': position,
        'data-orientation': orientation,
      },
    });
  },
);

CanvasOverlay.displayName = 'Canvas.Overlay';

export interface CanvasPanelProps extends Omit<useRender.ComponentProps<'div'>, 'className'> {
  className?: string;
}

export const CanvasPanel = React.forwardRef<HTMLDivElement, CanvasPanelProps>(function CanvasPanel(
  { className, render, ...props },
  ref,
) {
  return useRender({
    defaultTagName: 'div',
    ref,
    render,
    props: {
      ...props,
      className: cn(
        'bg-city-surface-raised text-city-foreground border-city-border rounded-city-md shadow-city-popup min-w-0 border p-3',
        className,
      ),
      'data-city-canvas-panel': '',
    },
  });
});

CanvasPanel.displayName = 'Canvas.Panel';

export const Canvas = {
  Root: CanvasRoot,
  Viewport: CanvasViewport,
  Background: CanvasBackground,
  Overlay: CanvasOverlay,
  Panel: CanvasPanel,
};
