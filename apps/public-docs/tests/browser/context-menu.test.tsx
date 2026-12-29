import { render, screen, within } from '@testing-library/react';
import { ContextMenu } from '@opnay/city-ds-react/context-menu';
import { describe, expect, it, vi } from 'vitest';
import { cdp, page, userEvent } from 'vitest/browser';

import ContextMenuActionsExample from '../../src/docs/components/context-menu/examples/actions';
import CanvasContextMenuExample from '../../src/docs/components/context-menu/examples/canvas';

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

describe('nested Canvas and Graph context menus', () => {
  it('opens only the target menu, preserves command scope, and restores target focus', async () => {
    render(<CanvasContextMenuExample />);
    const canvas = page.getByRole('group', { name: /^캔버스$/ });
    const first = page.getByRole('group', { name: '입력 노드' });
    const second = page.getByRole('group', { name: '처리 노드' });

    await userEvent.click(first, { button: 'right', position: { x: 16, y: 45 } });
    await expect.element(page.getByRole('menu', { name: '입력 노드 명령' })).toBeVisible();
    expect(screen.getAllByRole('menu')).toHaveLength(1);
    expect(document.querySelectorAll('[role="menu"][data-open]')).toHaveLength(1);
    expect(screen.queryByRole('menuitem', { name: '노드 추가' })).not.toBeInTheDocument();
    await userEvent.keyboard('[Home][Enter]');
    await expect.element(page.getByRole('status')).toHaveTextContent('입력 노드: 복제');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect
      .poll(() => document.activeElement)
      .toBe(screen.getByRole('group', { name: '입력 노드' }));

    await userEvent.click(second, { button: 'right', position: { x: 16, y: 45 } });
    await expect.element(page.getByRole('menu', { name: '처리 노드 명령' })).toBeVisible();
    expect(screen.getAllByRole('menu')).toHaveLength(1);
    expect(document.querySelectorAll('[role="menu"][data-open]')).toHaveLength(1);
    await userEvent.keyboard('[Escape]');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect
      .poll(() => document.activeElement)
      .toBe(screen.getByRole('group', { name: '처리 노드' }));
    expect(screen.getByRole('status')).toHaveTextContent('입력 노드: 복제');

    await userEvent.click(canvas, { button: 'right', position: { x: 16, y: 155 } });
    await expect.element(page.getByRole('menu', { name: '캔버스 명령' })).toBeVisible();
    expect(screen.getAllByRole('menu')).toHaveLength(1);
    expect(document.querySelectorAll('[role="menu"][data-open]')).toHaveLength(1);
    expect(screen.queryByRole('menuitem', { name: '복제' })).not.toBeInTheDocument();
    await userEvent.keyboard('[Home][Enter]');
    await expect.element(page.getByRole('status')).toHaveTextContent('캔버스: 노드 추가');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect
      .poll(() => document.activeElement)
      .toBe(screen.getByRole('group', { name: /^캔버스$/ }));

    // A modal menu must close before another target can receive a pointer press.
    const secondBounds = screen.getByRole('group', { name: '처리 노드' }).getBoundingClientRect();
    const frame = window.frameElement?.getBoundingClientRect();
    await userEvent.click(canvas, { button: 'right', position: { x: 16, y: 155 } });
    await expect.element(page.getByRole('menu', { name: '캔버스 명령' })).toBeVisible();
    // Base UI protects an opening context menu from its initiating pointer event for 500ms.
    await new Promise((resolve) => setTimeout(resolve, 600));
    const point = {
      x: secondBounds.left + 16 + (frame?.left ?? 0),
      y: secondBounds.top + 45 + (frame?.top ?? 0),
    };
    const session = cdp();
    await session.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      button: 'left',
      clickCount: 1,
      ...point,
    });
    await session.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      button: 'left',
      clickCount: 1,
      ...point,
    });
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    expect(document.querySelectorAll('[role="menu"][data-open]')).toHaveLength(0);
    await userEvent.click(second, { button: 'right', position: { x: 16, y: 45 } });
    await expect.element(page.getByRole('menu', { name: '처리 노드 명령' })).toBeVisible();
    expect(document.querySelectorAll('[role="menu"][data-open]')).toHaveLength(1);
    await userEvent.keyboard('[Escape]');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();

    const visible = screen.getByRole('button', { name: '처리 노드 작업 더 보기' });
    visible.focus();
    await userEvent.keyboard('[Enter]');
    await expect.element(page.getByRole('menu', { name: '처리 노드 명령' })).toBeVisible();
    expect(screen.getAllByRole('menu')).toHaveLength(1);
    expect(document.querySelectorAll('[role="menu"][data-open]')).toHaveLength(1);
    await userEvent.keyboard('[End][Enter]');
    await expect.element(page.getByRole('status')).toHaveTextContent('처리 노드: 삭제');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect.poll(() => document.activeElement).toBe(visible);
  });

  it('opens only the deepest touch target on long press', async () => {
    render(<CanvasContextMenuExample />);
    const bounds = screen.getByRole('group', { name: '처리 노드' }).getBoundingClientRect();
    const frame = window.frameElement?.getBoundingClientRect();
    const point = {
      x: bounds.left + 16 + (frame?.left ?? 0),
      y: bounds.top + 45 + (frame?.top ?? 0),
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
      await expect
        .element(page.getByRole('menu', { name: '처리 노드 명령' }), {
          timeout: 2000,
        })
        .toBeVisible();
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      });
      touching = false;
      expect(screen.getAllByRole('menu')).toHaveLength(1);
      expect(document.querySelectorAll('[role="menu"][data-open]')).toHaveLength(1);
      expect(screen.queryByRole('menuitem', { name: '노드 추가' })).not.toBeInTheDocument();
    } finally {
      if (touching) {
        await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
      }
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    }
  });
});
