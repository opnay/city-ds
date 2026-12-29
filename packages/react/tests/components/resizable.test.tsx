import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Resizable as RootResizable } from '../../src';
import { Resizable, type ResizableRootProps } from '../../src/components/resizable';

function Example(props: ResizableRootProps) {
  return (
    <Resizable.Root {...props}>
      <Resizable.Panel id="primary">Primary</Resizable.Panel>
      <Resizable.Handle aria-label="Primary size" aria-controls="primary" />
      <Resizable.Panel>Secondary</Resizable.Panel>
    </Resizable.Root>
  );
}

describe('Resizable', () => {
  it('renders deterministically on the server and exports the same root and subpath', () => {
    expect(RootResizable).toBe(Resizable);
    const markup = renderToString(<Example defaultSize={30} />);
    expect(markup).toContain('aria-valuenow="30"');
    expect(markup).toContain('aria-orientation="vertical"');
    expect(markup).toContain('aria-controls="primary"');
    expect(markup).toContain('30fr');
  });

  it('controls two panes with keyboard changes and clamps at limits', () => {
    const change = vi.fn();
    const end = vi.fn();
    render(
      <Example
        defaultSize={35}
        minSize={20}
        maxSize={60}
        step={10}
        onSizeChange={change}
        onSizeChangeEnd={end}
      />,
    );
    const handle = screen.getByRole('separator', { name: 'Primary size' });
    handle.focus();
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(handle).toHaveAttribute('aria-valuenow', '45');
    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    expect(handle).toHaveAttribute('aria-valuenow', '45');
    fireEvent.keyDown(handle, { key: 'End' });
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(handle).toHaveAttribute('aria-valuenow', '60');
    fireEvent.keyDown(handle, { key: 'Home' });
    expect(handle).toHaveAttribute('aria-valuenow', '20');
    expect(handle).toHaveFocus();
    expect(change.mock.calls).toEqual([[45], [60], [20]]);
    expect(end.mock.calls).toEqual(change.mock.calls);
  });

  it('uses the supplied controlled size, vertical keyboard directions and dynamic constraints', () => {
    const change = vi.fn();
    const { rerender } = render(<Example orientation="vertical" size={50} onSizeChange={change} />);
    const handle = screen.getByRole('separator');
    expect(handle).toHaveAttribute('aria-orientation', 'horizontal');
    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    expect(change).toHaveBeenCalledWith(55);
    expect(handle).toHaveAttribute('aria-valuenow', '50');
    rerender(
      <Example orientation="vertical" size={80} minSize={20} maxSize={60} onSizeChange={change} />,
    );
    expect(handle).toHaveAttribute('aria-valuenow', '60');
    expect(handle).toHaveAttribute('aria-valuemax', '60');
    fireEvent.keyDown(handle, { key: 'ArrowUp' });
    expect(change).toHaveBeenLastCalledWith(55);
  });

  it('does not resize when disabled or when a consumer prevents the event', () => {
    const change = vi.fn();
    const { rerender } = render(<Example defaultSize={50} disabled onSizeChange={change} />);
    const handle = screen.getByRole('separator');
    expect(handle).toHaveAttribute('tabindex', '-1');
    expect(handle).toHaveAttribute('aria-disabled', 'true');
    fireEvent.keyDown(handle, { key: 'End' });
    expect(change).not.toHaveBeenCalled();
    rerender(
      <Resizable.Root onSizeChange={change}>
        <Resizable.Panel id="primary">Primary</Resizable.Panel>
        <Resizable.Handle
          aria-label="Primary size"
          aria-controls="primary"
          onKeyDown={(event) => event.preventDefault()}
        />
        <Resizable.Panel>Secondary</Resizable.Panel>
      </Resizable.Root>,
    );
    fireEvent.keyDown(screen.getByRole('separator'), { key: 'End' });
    expect(change).not.toHaveBeenCalled();
  });
});
