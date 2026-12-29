import { render, screen, within } from '@testing-library/react';
import { ContextMenu } from '@opnay/city-ds-react/context-menu';
import { describe, expect, it, vi } from 'vitest';
import { cdp, page, userEvent } from 'vitest/browser';

import ContextMenuActionsExample from '../../src/docs/components/context-menu/examples/actions';

describe('ContextMenu browser interactions', () => {
  it('opens at a real right-click, supports keyboard commands and has an equivalent visible menu', async () => {
    render(<ContextMenuActionsExample density="compact" />);
    const region = screen.getByRole('group', { name: '프로젝트 파일' });
    const target = page.getByRole('group', { name: '프로젝트 파일' });
    await userEvent.click(target);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(region).toHaveFocus();

    const bounds = region.getBoundingClientRect();
    await userEvent.click(target, { button: 'right', position: { x: 15, y: 15 } });
    await expect.element(page.getByRole('menu', { name: '파일 명령' })).toBeVisible();
    const menu = screen.getByRole('menu', { name: '파일 명령' });
    expect(menu).toHaveAttribute('data-city-density', 'compact');
    const popupBounds = menu.getBoundingClientRect();
    expect(Math.abs(popupBounds.left - (bounds.left + 15))).toBeLessThan(12);
    expect(Math.abs(popupBounds.top - (bounds.top + 15))).toBeLessThan(12);

    await userEvent.keyboard('[Escape]');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect.poll(() => document.activeElement).toBe(region);

    await userEvent.click(target, { button: 'right' });
    await expect.element(page.getByRole('menu')).toBeVisible();
    await userEvent.keyboard('[Home][Enter]');
    await expect.element(page.getByRole('status')).toHaveTextContent('이름 변경');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();

    const more = screen.getByRole('button', { name: '파일 작업 더 보기' });
    more.focus();
    await userEvent.keyboard('[Enter]');
    await expect.element(page.getByRole('menu')).toBeVisible();
    expect(within(screen.getByRole('menu')).getAllByRole('menuitem')).toHaveLength(3);
    await userEvent.keyboard('[End][Enter]');
    await expect.element(page.getByRole('status')).toHaveTextContent('삭제');
    await expect.poll(() => document.activeElement).toBe(more);
  });

  it('opens an actual pointer-anchored submenu on hover and executes an item', async () => {
    const onCopy = vi.fn();
    render(
      <ContextMenu.Root>
        <ContextMenu.Trigger className="h-24 w-48 border" role="group" aria-label="File">
          File
        </ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Positioner>
            <ContextMenu.Popup>
              <ContextMenu.SubmenuRoot>
                <ContextMenu.SubmenuTrigger>Copy</ContextMenu.SubmenuTrigger>
                <ContextMenu.Portal>
                  <ContextMenu.Positioner>
                    <ContextMenu.Popup>
                      <ContextMenu.Item onClick={onCopy}>Copy path</ContextMenu.Item>
                    </ContextMenu.Popup>
                  </ContextMenu.Positioner>
                </ContextMenu.Portal>
              </ContextMenu.SubmenuRoot>
            </ContextMenu.Popup>
          </ContextMenu.Positioner>
        </ContextMenu.Portal>
      </ContextMenu.Root>,
    );
    await userEvent.click(page.getByRole('group', { name: 'File' }), {
      button: 'right',
      position: { x: 40, y: 40 },
    });
    const copy = page.getByRole('menuitem', { name: 'Copy', exact: true });
    await expect.element(copy).toBeVisible();
    await userEvent.hover(copy);
    const copyPath = page.getByRole('menuitem', { name: 'Copy path' });
    await expect.element(copyPath).toBeVisible();
    await userEvent.click(copyPath);
    expect(onCopy).toHaveBeenCalledOnce();
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
  });

  it('opens on a sustained touch rather than a tap in Chromium touch emulation', async () => {
    render(<ContextMenuActionsExample />);
    const target = screen.getByRole('group', { name: '프로젝트 파일' });
    const area = target.getBoundingClientRect();
    const frame = window.frameElement?.getBoundingClientRect();
    const point = {
      x: area.left + area.width / 2 + (frame?.left ?? 0),
      y: area.top + area.height / 2 + (frame?.top ?? 0),
    };
    const session = cdp();
    await session.send('Emulation.setTouchEmulationEnabled', {
      enabled: true,
      maxTouchPoints: 1,
    });
    let touching = false;
    try {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [point],
      });
      touching = true;
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      });
      touching = false;
      await new Promise((resolve) => setTimeout(resolve, 600));
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();

      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [point],
      });
      touching = true;
      await expect.element(page.getByRole('menu'), { timeout: 2000 }).toBeVisible();
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      });
      touching = false;
      expect(screen.getByRole('menu')).toBeVisible();
    } finally {
      if (touching) {
        await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
      }
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    }
  });
});
