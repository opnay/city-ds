'use client';

import * as React from 'react';
import { useRender } from '@base-ui/react/use-render';

import { cn } from '../../lib/cn.js';

export interface GraphNodeProps extends Omit<useRender.ComponentProps<'div'>, 'className'> {
  className?: string;
  selected?: boolean;
  dragging?: boolean;
}

export const GraphNode = React.forwardRef<HTMLDivElement, GraphNodeProps>(function GraphNode(
  { className, selected = false, dragging = false, render, ...props },
  ref,
) {
  return useRender({
    defaultTagName: 'div',
    ref,
    render,
    props: {
      ...props,
      className: cn(
        'bg-city-surface-raised text-city-foreground border-city-border rounded-city-md relative grid min-h-0 min-w-0 content-start border',
        'data-[selected]:outline-city-ring data-[selected]:outline-2 data-[dragging]:shadow-city-popup',
        className,
      ),
      'data-city-graph-node': '',
      'data-selected': selected ? '' : undefined,
      'data-dragging': dragging ? '' : undefined,
    },
  });
});

GraphNode.displayName = 'Graph.Node';

export interface GraphNodeHeaderProps extends Omit<useRender.ComponentProps<'div'>, 'className'> {
  className?: string;
}

export const GraphNodeHeader = React.forwardRef<HTMLDivElement, GraphNodeHeaderProps>(
  function GraphNodeHeader({ className, render, ...props }, ref) {
    return useRender({
      defaultTagName: 'div',
      ref,
      render,
      props: {
        ...props,
        className: cn(
          'city-text-supporting border-city-border flex min-w-0 items-center gap-2 border-b px-3 py-2 font-medium',
          className,
        ),
        'data-city-graph-node-header': '',
      },
    });
  },
);

GraphNodeHeader.displayName = 'Graph.NodeHeader';

export interface GraphNodeBodyProps extends Omit<useRender.ComponentProps<'div'>, 'className'> {
  className?: string;
}

export const GraphNodeBody = React.forwardRef<HTMLDivElement, GraphNodeBodyProps>(
  function GraphNodeBody({ className, render, ...props }, ref) {
    return useRender({
      defaultTagName: 'div',
      ref,
      render,
      props: {
        ...props,
        className: cn(
          'city-text-caption text-city-muted-foreground grid min-w-0 gap-2 p-3',
          className,
        ),
        'data-city-graph-node-body': '',
      },
    });
  },
);

GraphNodeBody.displayName = 'Graph.NodeBody';

export interface GraphPortProps extends Omit<useRender.ComponentProps<'div'>, 'className'> {
  className?: string;
  connected?: boolean;
}

export const GraphPort = React.forwardRef<HTMLDivElement, GraphPortProps>(function GraphPort(
  { className, connected = false, render, ...props },
  ref,
) {
  return useRender({
    defaultTagName: 'div',
    ref,
    render,
    props: {
      ...props,
      className: cn('city-graph-port', className),
      'data-city-graph-port': '',
      'data-connected': connected ? '' : undefined,
    },
  });
});

GraphPort.displayName = 'Graph.Port';

export interface GraphEdgeProps extends React.ComponentPropsWithoutRef<'path'> {
  selected?: boolean;
}

export const GraphEdge = React.forwardRef<SVGPathElement, GraphEdgeProps>(function GraphEdge(
  { className, selected = false, ...props },
  ref,
) {
  return (
    <path
      {...props}
      ref={ref}
      className={cn('city-graph-edge', className)}
      data-city-graph-edge=""
      data-selected={selected ? '' : undefined}
    />
  );
});

GraphEdge.displayName = 'Graph.Edge';

export interface GraphEdgeLabelProps extends Omit<useRender.ComponentProps<'span'>, 'className'> {
  className?: string;
  selected?: boolean;
}

export const GraphEdgeLabel = React.forwardRef<HTMLSpanElement, GraphEdgeLabelProps>(
  function GraphEdgeLabel({ className, selected = false, render, ...props }, ref) {
    return useRender({
      defaultTagName: 'span',
      ref,
      render,
      props: {
        ...props,
        className: cn(
          'city-text-caption bg-city-surface-raised border-city-border text-city-foreground rounded-city-sm inline-flex max-w-full items-center border px-1.5 py-0.5 break-words data-[selected]:border-city-ring',
          className,
        ),
        'data-city-graph-edge-label': '',
        'data-selected': selected ? '' : undefined,
      },
    });
  },
);

GraphEdgeLabel.displayName = 'Graph.EdgeLabel';

export const Graph = {
  Node: GraphNode,
  NodeHeader: GraphNodeHeader,
  NodeBody: GraphNodeBody,
  Port: GraphPort,
  Edge: GraphEdge,
  EdgeLabel: GraphEdgeLabel,
};
