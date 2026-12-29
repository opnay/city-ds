'use client';

import * as React from 'react';
import { useRender } from '@base-ui/react/use-render';

import { cn } from '../../lib/cn.js';

export type ResizableOrientation = 'horizontal' | 'vertical';

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

interface ResizableContextValue {
  orientation: ResizableOrientation;
  size: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  change: (size: number) => void;
  onSizeChangeEnd?: ((size: number) => void) | undefined;
}

const ResizableContext = React.createContext<ResizableContextValue | null>(null);

export interface ResizableRootProps extends Omit<useRender.ComponentProps<'div'>, 'className'> {
  className?: string;
  orientation?: ResizableOrientation;
  /** First pane's percentage of the available space, excluding the handle. */
  size?: number;
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  step?: number;
  disabled?: boolean;
  onSizeChange?: (size: number) => void;
  onSizeChangeEnd?: (size: number) => void;
}

export const ResizableRoot = React.forwardRef<HTMLDivElement, ResizableRootProps>(
  function ResizableRoot(
    {
      className,
      render,
      style,
      orientation = 'horizontal',
      size: controlledSize,
      defaultSize = 50,
      minSize = 10,
      maxSize = 90,
      step = 5,
      disabled = false,
      onSizeChange,
      onSizeChangeEnd,
      ...props
    },
    ref,
  ) {
    const [uncontrolledSize, setUncontrolledSize] = React.useState(defaultSize);
    const min = clamp(Number.isFinite(minSize) ? minSize : 10, 0, 100);
    const max = clamp(Number.isFinite(maxSize) ? maxSize : 90, min, 100);
    const requestedSize = controlledSize ?? uncontrolledSize;
    const size = clamp(Number.isFinite(requestedSize) ? requestedSize : 50, min, max);
    const tracks = `minmax(0, ${size}fr) var(--city-resizable-handle-size) minmax(0, ${100 - size}fr)`;
    const contextValue: ResizableContextValue = {
      orientation,
      size,
      min,
      max,
      step: Number.isFinite(step) && step > 0 ? step : 5,
      disabled: disabled || min === max,
      change(next) {
        if (controlledSize === undefined) setUncontrolledSize(next);
        onSizeChange?.(next);
      },
      onSizeChangeEnd,
    };
    const element = useRender({
      defaultTagName: 'div',
      ref,
      render,
      props: {
        ...props,
        className: cn('city-resizable grid min-h-0 min-w-0 overflow-hidden', className),
        style: {
          ...style,
          ...(orientation === 'horizontal'
            ? { gridTemplateColumns: tracks, gridTemplateRows: 'minmax(0, 1fr)' }
            : { gridTemplateRows: tracks, gridTemplateColumns: 'minmax(0, 1fr)' }),
        },
        'data-city-resizable': '',
        'data-orientation': orientation,
      },
    });
    return <ResizableContext.Provider value={contextValue}>{element}</ResizableContext.Provider>;
  },
);

ResizableRoot.displayName = 'Resizable.Root';

export interface ResizablePanelProps extends Omit<useRender.ComponentProps<'div'>, 'className'> {
  className?: string;
}

export const ResizablePanel = React.forwardRef<HTMLDivElement, ResizablePanelProps>(
  function ResizablePanel({ className, render, ...props }, ref) {
    return useRender({
      defaultTagName: 'div',
      ref,
      render,
      props: {
        ...props,
        className: cn('min-h-0 min-w-0 overflow-auto', className),
        'data-city-resizable-panel': '',
      },
    });
  },
);

ResizablePanel.displayName = 'Resizable.Panel';

export interface ResizableHandleProps extends Omit<
  useRender.ComponentProps<'div'>,
  | 'className'
  | 'role'
  | 'tabIndex'
  | 'aria-orientation'
  | 'aria-valuemin'
  | 'aria-valuemax'
  | 'aria-valuenow'
> {
  className?: string;
  'aria-controls': string;
}

interface Drag {
  pointer: number;
  coordinate: number;
  span: number;
  direction: number;
  initial: number;
  latest: number;
}

export const ResizableHandle = React.forwardRef<HTMLDivElement, ResizableHandleProps>(
  function ResizableHandle(
    {
      className,
      render,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      onKeyDown,
      ...props
    },
    ref,
  ) {
    const context = React.useContext(ResizableContext);
    if (!context) throw new Error('Resizable.Handle must be inside Resizable.Root');
    const { orientation, size, min, max, step, disabled, change, onSizeChangeEnd } = context;
    const horizontal = orientation === 'horizontal';
    const drag = React.useRef<Drag | null>(null);
    const [dragging, setDragging] = React.useState(false);

    function coordinate(event: React.PointerEvent<HTMLDivElement>) {
      return horizontal ? event.clientX : event.clientY;
    }

    function direction(element: HTMLElement) {
      return horizontal && getComputedStyle(element).direction === 'rtl' ? -1 : 1;
    }

    function start(event: React.PointerEvent<HTMLDivElement>) {
      onPointerDown?.(event);
      if (
        event.defaultPrevented ||
        disabled ||
        drag.current ||
        event.button !== 0 ||
        !event.isPrimary
      )
        return;
      const handle = event.currentTarget;
      const primary = handle.previousElementSibling?.getBoundingClientRect();
      const secondary = handle.nextElementSibling?.getBoundingClientRect();
      if (!primary || !secondary) return;
      const span = horizontal ? primary.width + secondary.width : primary.height + secondary.height;
      if (span <= 0) return;
      event.preventDefault();
      handle.focus();
      handle.setPointerCapture(event.pointerId);
      drag.current = {
        pointer: event.pointerId,
        coordinate: coordinate(event),
        direction: direction(handle),
        span,
        initial: size,
        latest: size,
      };
      setDragging(true);
    }

    function move(event: React.PointerEvent<HTMLDivElement>) {
      onPointerMove?.(event);
      const active = drag.current;
      if (event.defaultPrevented || disabled || !active || active.pointer !== event.pointerId)
        return;
      const delta =
        ((coordinate(event) - active.coordinate) * active.direction * 100) / active.span;
      const next = clamp(active.initial + delta, min, max);
      if (next === active.latest) return;
      active.latest = next;
      change(next);
    }

    function finish(event: React.PointerEvent<HTMLDivElement>, cancelled = false) {
      const active = drag.current;
      if (!active || active.pointer !== event.pointerId) return;
      drag.current = null;
      setDragging(false);
      if (active.latest !== active.initial) {
        if (cancelled) change(clamp(active.initial, min, max));
        else onSizeChangeEnd?.(active.latest);
      }
    }

    return useRender({
      defaultTagName: 'div',
      ref,
      render,
      props: {
        ...props,
        role: 'separator',
        tabIndex: disabled ? -1 : 0,
        'aria-disabled': disabled || undefined,
        'aria-orientation': horizontal ? 'vertical' : 'horizontal',
        'aria-valuemin': min,
        'aria-valuemax': max,
        'aria-valuenow': size,
        'aria-valuetext': props['aria-valuetext'] ?? `${Number(size.toFixed(1))}%`,
        className: cn(
          'city-resizable-handle relative min-h-0 min-w-0 touch-none select-none',
          className,
        ),
        'data-city-resizable-handle': '',
        'data-orientation': orientation,
        'data-dragging': dragging ? '' : undefined,
        'data-disabled': disabled ? '' : undefined,
        onPointerDown: start,
        onPointerMove: move,
        onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
          onPointerUp?.(event);
          finish(event);
        },
        onPointerCancel(event: React.PointerEvent<HTMLDivElement>) {
          onPointerCancel?.(event);
          finish(event, true);
        },
        onLostPointerCapture(event: React.PointerEvent<HTMLDivElement>) {
          onLostPointerCapture?.(event);
          finish(event, true);
        },
        onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
          onKeyDown?.(event);
          if (
            event.defaultPrevented ||
            disabled ||
            drag.current ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
          )
            return;
          const increment = horizontal ? 'ArrowRight' : 'ArrowDown';
          const decrement = horizontal ? 'ArrowLeft' : 'ArrowUp';
          let next = size;
          if (event.key === 'Home') next = min;
          else if (event.key === 'End') next = max;
          else if (event.key === increment) next += step * direction(event.currentTarget);
          else if (event.key === decrement) next -= step * direction(event.currentTarget);
          else return;
          event.preventDefault();
          next = clamp(next, min, max);
          if (next === size) return;
          change(next);
          onSizeChangeEnd?.(next);
        },
      },
    });
  },
);

ResizableHandle.displayName = 'Resizable.Handle';

export const Resizable = {
  Root: ResizableRoot,
  Panel: ResizablePanel,
  Handle: ResizableHandle,
};
