import * as React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Canvas as RootCanvas, Graph as RootGraph } from '../../src';
import { Canvas } from '../../src/components/canvas';
import { Graph } from '../../src/components/graph';

describe('Canvas and Graph', () => {
  it('exports the same primitives from the root and standalone subpaths', () => {
    expect(RootCanvas).toBe(Canvas);
    expect(RootGraph).toBe(Graph);
  });

  it('keeps the engine-owned viewport and overlay children accessible', () => {
    const ref = React.createRef<HTMLDivElement>();
    const action = vi.fn();
    const { rerender } = render(
      <Canvas.Root render={<section />} aria-label="Canvas workspace">
        <Canvas.Viewport ref={ref}>
          <Canvas.Background grid="lines" />
          <Canvas.Overlay position="bottom-end">
            <Canvas.Panel>
              <button type="button" onClick={action}>
                Zoom
              </button>
            </Canvas.Panel>
          </Canvas.Overlay>
        </Canvas.Viewport>
      </Canvas.Root>,
    );
    const root = screen.getByRole('region', { name: 'Canvas workspace' });
    expect(root).toHaveAttribute('data-city-canvas');
    expect(ref.current).toHaveAttribute('data-city-canvas-viewport');
    expect(root.querySelector('[data-city-canvas-background]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(root.querySelector('[data-city-canvas-background]')).toHaveAttribute(
      'data-grid',
      'lines',
    );
    expect(root.querySelector('[data-city-canvas-overlay]')).toHaveAttribute(
      'data-position',
      'bottom-end',
    );
    screen.getByRole('button', { name: 'Zoom' }).click();
    expect(action).toHaveBeenCalledOnce();

    rerender(
      <Canvas.Root>
        <Canvas.Viewport>
          <Canvas.Background grid="none" />
        </Canvas.Viewport>
      </Canvas.Root>,
    );
    expect(document.querySelector('[data-city-canvas-background]')).toHaveAttribute(
      'data-grid',
      'none',
    );
  });

  it('lays out overlay children horizontally by default and vertically when requested', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { rerender } = render(
      <Canvas.Overlay ref={ref} position="bottom-end">
        <button>Zoom in</button>
        <button>Zoom out</button>
      </Canvas.Overlay>,
    );
    expect(ref.current).toHaveAttribute('data-orientation', 'horizontal');
    expect(ref.current).toHaveClass('flex', 'flex-row', 'end-3', 'bottom-3');
    rerender(
      <Canvas.Overlay
        ref={ref}
        position="bottom-end"
        orientation="vertical"
        render={<Canvas.Panel />}
      >
        <button>Zoom in</button>
        <button>Zoom out</button>
      </Canvas.Overlay>,
    );
    expect(ref.current).toHaveAttribute('data-position', 'bottom-end');
    expect(ref.current).toHaveAttribute('data-orientation', 'vertical');
    expect(ref.current).toHaveAttribute('data-city-canvas-panel');
    expect(ref.current).toHaveClass('flex-col', 'end-3', 'bottom-3');
    expect(ref.current).not.toHaveClass('flex-row');
    rerender(<Canvas.Overlay ref={ref} orientation="vertical" className="flex-row" />);
    expect(ref.current).toHaveClass('flex-row');
    expect(ref.current).not.toHaveClass('flex-col');
  });

  it('uses external node and port state without creating its own selection or gestures', () => {
    const ref = React.createRef<HTMLDivElement>();
    const action = vi.fn();
    function NodeExample({ selected }: { selected: boolean }) {
      return (
        <Graph.Node selected={selected} dragging={selected} ref={ref}>
          <Graph.NodeHeader>Input</Graph.NodeHeader>
          <Graph.NodeBody>Content</Graph.NodeBody>
          <Graph.Port
            connected={selected}
            render={<button type="button" onClick={action} aria-label="Connect" />}
          />
        </Graph.Node>
      );
    }

    const { rerender } = render(<NodeExample selected={false} />);
    const node = ref.current!;
    const port = screen.getByRole('button', { name: 'Connect' });
    expect(node).not.toHaveAttribute('data-selected');
    port.click();
    expect(action).toHaveBeenCalledOnce();
    expect(node).not.toHaveAttribute('data-selected');
    rerender(<NodeExample selected />);
    expect(ref.current).toBe(node);
    expect(node).toHaveAttribute('data-selected');
    expect(node).toHaveAttribute('data-dragging');
    expect(port).toHaveAttribute('data-connected');
    rerender(<NodeExample selected={false} />);
    expect(node).not.toHaveAttribute('data-selected');
    expect(node).not.toHaveAttribute('data-dragging');
    expect(port).not.toHaveAttribute('data-connected');
  });

  it('accepts an SVG path and marker supplied by the consumer', () => {
    const ref = React.createRef<SVGPathElement>();
    const { rerender } = render(
      <>
        <svg>
          <Graph.Edge d="M 0 0 L 50 20" markerEnd="url(#arrow)" ref={ref} selected />
        </svg>
        <Graph.EdgeLabel selected>Flow</Graph.EdgeLabel>
      </>,
    );
    expect(ref.current).toHaveAttribute('d', 'M 0 0 L 50 20');
    expect(ref.current).toHaveAttribute('marker-end', 'url(#arrow)');
    expect(ref.current).toHaveAttribute('data-selected');
    expect(screen.getByText('Flow')).toHaveAttribute('data-selected');
    rerender(
      <svg>
        <Graph.Edge d="M 10 0 L 50 20" ref={ref} />
      </svg>,
    );
    expect(ref.current).toHaveAttribute('d', 'M 10 0 L 50 20');
    expect(ref.current).not.toHaveAttribute('data-selected');
  });
});
