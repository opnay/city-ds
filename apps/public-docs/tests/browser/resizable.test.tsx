import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { cdp, page, userEvent } from 'vitest/browser';
import { Resizable } from '@opnay/city-ds-react/resizable';

import WorkspaceExample from '../../src/docs/components/resizable/examples/workspace';
import ControlledExample from '../../src/docs/components/resizable/examples/controlled';

function panels(handle: HTMLElement) {
  return [
    handle.previousElementSibling!.getBoundingClientRect(),
    handle.nextElementSibling!.getBoundingClientRect(),
  ] as const;
}

describe('Resizable browser interaction', () => {
  it.each(['horizontal', 'vertical'] as const)(
    'resizes %s panes with keyboard, actual pointer drag and clamps',
    async (orientation) => {
      render(
        <div style={{ width: 360 }}>
          <WorkspaceExample orientation={orientation} />
        </div>,
      );
      const handle = screen.getByRole('separator', { name: '프로젝트 영역 크기' });
      const horizontal = orientation === 'horizontal';
      const measure = () => {
        const [first, second] = panels(handle);
        return horizontal
          ? first.width / (first.width + second.width)
          : first.height / (first.height + second.height);
      };
      expect(measure()).toBeCloseTo(0.35, 2);
      await userEvent.tab();
      // Chromium focuses an overflowing primary panel before its sibling handle.
      if (document.activeElement === handle.previousElementSibling) await userEvent.tab();
      expect(handle).toHaveFocus();
      expect(getComputedStyle(handle).outlineStyle).toBe('solid');
      expect(handle).toHaveAttribute('aria-orientation', horizontal ? 'vertical' : 'horizontal');
      await userEvent.keyboard(horizontal ? '[ArrowRight]' : '[ArrowDown]');
      expect(handle).toHaveAttribute('aria-valuenow', '40');
      expect(measure()).toBeCloseTo(0.4, 2);
      const rect = handle.getBoundingClientRect();
      const point = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
      await userEvent.pointer([
        { coords: point, keys: '[MouseLeft>]' },
        { coords: { x: point.x + (horizontal ? 200 : 0), y: point.y + (horizontal ? 0 : 200) } },
        '[/MouseLeft]',
      ]);
      expect(handle).toHaveAttribute('aria-valuenow', '65');
      expect(measure()).toBeCloseTo(0.65, 2);
      expect(handle).toHaveFocus();
      expect(handle).not.toHaveAttribute('data-dragging');
      await userEvent.keyboard('[Home]');
      expect(measure()).toBeCloseTo(0.2, 2);
    },
  );

  it('publishes the committed value and lets the app reset controlled state', async () => {
    render(<ControlledExample />);
    const handle = screen.getByRole('separator');
    handle.focus();
    await userEvent.keyboard('[End]');
    expect(screen.getByRole('status')).toHaveTextContent('75%');
    expect(handle).toHaveAttribute('aria-valuenow', '75');
    await userEvent.click(page.getByRole('button', { name: '초기 크기' }));
    expect(handle).toHaveAttribute('aria-valuenow', '40');
    expect(screen.getByRole('status')).toHaveTextContent('40%');
  });

  it('supports an actual touch drag and restores initial size after touch cancellation', async () => {
    render(
      <div style={{ width: 360 }}>
        <ControlledExample />
      </div>,
    );
    const handle = screen.getByRole('separator');
    const session = cdp();
    await session.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    let touching = false;
    try {
      const drag = async (cancel: boolean) => {
        const startingSize = Number(handle.getAttribute('aria-valuenow'));
        const area = handle.getBoundingClientRect();
        const frame = window.frameElement?.getBoundingClientRect();
        const point = {
          x: area.x + area.width / 2 + (frame?.left ?? 0),
          y: area.y + area.height / 2 + (frame?.top ?? 0),
        };
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [point],
        });
        touching = true;
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: point.x + 50, y: point.y }],
        });
        await expect.poll(() => handle.hasAttribute('data-dragging')).toBe(true);
        await expect
          .poll(() => Number(handle.getAttribute('aria-valuenow')))
          .toBeGreaterThan(startingSize);
        expect(screen.getByRole('status')).toHaveTextContent(`${Math.round(startingSize)}%`);
        await session.send('Input.dispatchTouchEvent', {
          type: cancel ? 'touchCancel' : 'touchEnd',
          touchPoints: [],
        });
        touching = false;
      };
      await drag(true);
      expect(handle).toHaveAttribute('aria-valuenow', '40');
      expect(screen.getByRole('status')).toHaveTextContent('40%');
      expect(handle).not.toHaveAttribute('data-dragging');
      await drag(false);
      expect(Number(handle.getAttribute('aria-valuenow'))).toBeGreaterThan(40);
      expect(screen.getByRole('status')).not.toHaveTextContent('40%');
      expect(handle).not.toHaveAttribute('data-dragging');
    } finally {
      if (touching)
        await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    }
  });

  it('reverses horizontal keyboard directions in RTL', async () => {
    render(
      <Resizable.Root dir="rtl" defaultSize={50} style={{ width: 360, height: 100 }}>
        <Resizable.Panel id="rtl-primary">Primary</Resizable.Panel>
        <Resizable.Handle aria-label="RTL size" aria-controls="rtl-primary" />
        <Resizable.Panel>Secondary</Resizable.Panel>
      </Resizable.Root>,
    );
    const handle = screen.getByRole('separator');
    handle.focus();
    await userEvent.keyboard('[ArrowLeft]');
    expect(handle).toHaveAttribute('aria-valuenow', '55');
    await userEvent.keyboard('[ArrowRight]');
    expect(handle).toHaveAttribute('aria-valuenow', '50');
  });
});
