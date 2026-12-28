import { render, screen } from '@testing-library/react';
import { Popover, Progress, Select, Switch, Toaster, toast } from '@opnay/city-ds-react';
import { describe, expect, it, vi } from 'vitest';
import { cdp, page, userEvent } from 'vitest/browser';

function motionClassesAreDisabled(element: Element) {
  const style = getComputedStyle(element);
  return style.animationName === 'none' && style.transitionProperty === 'none';
}

describe('control media contracts', () => {
  it('disables Progress, Switch and Select indicator motion without hiding their states', async () => {
    const session = cdp();
    try {
      await session.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      });
      expect(matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true);
      const { container } = render(
        <>
          <Progress.Root aria-label="Loading" value={null}>
            <Progress.Track>
              <Progress.Indicator data-testid="indicator" />
            </Progress.Track>
          </Progress.Root>
          <Progress.Circular aria-label="Loading circular" value={null} />
          <Switch aria-label="Notifications" />
          <Select.Root defaultValue="draft">
            <Select.Trigger aria-label="Status">
              <Select.Value />
              <Select.Icon />
            </Select.Trigger>
            <Select.Portal>
              <Select.Positioner>
                <Select.Popup>
                  <Select.List>
                    <Select.Item value="draft">Draft</Select.Item>
                  </Select.List>
                </Select.Popup>
              </Select.Positioner>
            </Select.Portal>
          </Select.Root>
        </>,
      );
      const linear = screen.getByTestId('indicator');
      const circular = container.querySelector('[data-city-progress-circular] circle:last-child')!;
      const switchControl = screen.getByRole('switch', { name: 'Notifications' });
      const thumb = switchControl.querySelector('span')!;
      const selectIcon = container.querySelector('[data-city-select-icon] svg')!;
      expect(linear).toHaveAttribute('data-indeterminate');
      expect(screen.getByRole('progressbar', { name: 'Loading circular' })).toHaveAttribute(
        'data-indeterminate',
      );
      expect(linear.getBoundingClientRect().width).toBeGreaterThan(0);
      for (const element of [linear, circular, thumb, selectIcon]) {
        expect(motionClassesAreDisabled(element)).toBe(true);
      }
      const originalTranslation = getComputedStyle(thumb).translate;
      await userEvent.click(switchControl);
      expect(switchControl).toHaveAttribute('aria-checked', 'true');
      expect(getComputedStyle(thumb).translate).not.toBe(originalTranslation);
      await userEvent.click(screen.getByRole('combobox', { name: 'Status' }));
      expect(await screen.findByRole('listbox')).toBeVisible();
      expect(selectIcon.parentElement).toHaveAttribute('data-popup-open');
      expect(getComputedStyle(selectIcon).rotate).not.toBe('none');
    } finally {
      await session.send('Emulation.setEmulatedMedia', { features: [] });
    }
  });

  it('keeps default Popover long URLs inside a narrow viewport and restores focus', async () => {
    const previous = [window.innerWidth, window.innerHeight] as const;
    try {
      await page.viewport(320, 640);
      const url = `https://example.test/${'a'.repeat(150)}`;
      render(
        <div style={{ textAlign: 'right' }}>
          <Popover.Root>
            <Popover.Trigger>Show endpoint</Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner sideOffset={8}>
                <Popover.Popup>
                  <Popover.Title>Endpoint</Popover.Title>
                  <Popover.Description>{url}</Popover.Description>
                  <Popover.Arrow />
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        </div>,
      );
      const trigger = screen.getByRole('button', { name: 'Show endpoint' });
      await userEvent.click(trigger);
      const popup = await screen.findByRole('dialog', { name: 'Endpoint' });
      await expect.poll(() => popup.getBoundingClientRect().right).toBeLessThanOrEqual(320);
      expect(popup.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);
      const description = screen.getByText(url);
      expect(description.scrollWidth).toBeLessThanOrEqual(description.clientWidth);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
      await userEvent.keyboard('{Escape}');
      await expect.poll(() => screen.queryByRole('dialog')).toBeNull();
      expect(trigger).toHaveFocus();
    } finally {
      await page.viewport(...previous);
    }
  });

  it('keeps coarse-pointer toast action, cancel and close controls large and disjoint', async () => {
    const session = cdp();
    const previous = [window.innerWidth, window.innerHeight] as const;
    try {
      await page.viewport(320, 640);
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
      expect(matchMedia('(pointer: coarse)').matches).toBe(true);
      const onAction = vi.fn();
      render(
        <>
          <button
            type="button"
            onClick={() =>
              toast.warning('Review deployment', {
                action: { label: 'Review status', onClick: onAction },
                cancel: { label: 'Dismiss for now', onClick: () => undefined },
              })
            }
          >
            Show toast
          </button>
          <Toaster duration={Infinity} />
        </>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Show toast' }));
      const action = await screen.findByRole('button', { name: 'Review status' });
      const cancel = screen.getByRole('button', { name: 'Dismiss for now' });
      const close = screen.getByRole('button', { name: 'Close notification' });
      const controls = [action, cancel, close];
      const toastRoot = action.closest<HTMLElement>('[data-sonner-toast]')!;
      for (const control of controls) {
        const box = control.getBoundingClientRect();
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(320);
      }
      for (const [index, control] of controls.entries()) {
        const first = control.getBoundingClientRect();
        for (const other of controls.slice(index + 1)) {
          const second = other.getBoundingClientRect();
          const overlap =
            Math.min(first.right, second.right) > Math.max(first.left, second.left) &&
            Math.min(first.bottom, second.bottom) > Math.max(first.top, second.top);
          expect(overlap).toBe(false);
        }
      }
      expect(toastRoot.scrollWidth).toBeLessThanOrEqual(toastRoot.clientWidth);
      await userEvent.click(action);
      expect(onAction).toHaveBeenCalledOnce();
    } finally {
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
      await page.viewport(...previous);
    }
  });
});
