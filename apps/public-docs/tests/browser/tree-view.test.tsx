import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { cdp, page, userEvent } from 'vitest/browser';

import FilesExample from '../../src/docs/components/tree-view/examples/files';
import ContextExample from '../../src/docs/components/tree-view/examples/context';

describe('TreeView browser interactions', () => {
  it('navigates real nested branches, maintains focus and selects multiple items independently', async () => {
    render(<FilesExample selectionMode="multiple" density="compact" />);
    const tree = screen.getByRole('tree', { name: '프로젝트 파일' });
    tree.focus();
    const app = screen.getByRole('treeitem', { name: 'App.tsx' });
    expect(tree.getAttribute('aria-activedescendant')).toBe(app.id);
    await userEvent.keyboard('[ArrowDown][Space]');
    const folder = screen.getByRole('treeitem', { name: 'components' });
    expect(folder).toHaveAttribute('aria-selected', 'true');
    expect(app).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('[ArrowRight][ArrowRight]');
    const button = screen.getByRole('treeitem', { name: 'Button.tsx' });
    expect(tree.getAttribute('aria-activedescendant')).toBe(button.id);
    await userEvent.keyboard('[Enter]');
    expect(screen.getByRole('status')).toHaveTextContent('열기: Button.tsx');
    expect(button).toHaveAttribute('aria-selected', 'false');
    await userEvent.keyboard('[ArrowLeft][ArrowLeft]');
    expect(folder).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('treeitem', { name: 'Button.tsx' })).not.toBeInTheDocument();
    expect(tree.getAttribute('aria-activedescendant')).toBe(folder.id);
    expect(tree).toHaveFocus();
    const row = folder.querySelector('[data-city-tree-view-row]')!;
    expect(getComputedStyle(row).boxShadow).not.toBe('none');
  });

  it('keeps right-click scope independent from selection and restores keyboard navigation', async () => {
    render(<ContextExample />);
    const tree = screen.getByRole('tree', { name: '문서 탐색' });
    const folder = screen.getByRole('treeitem', { name: '문서 폴더' });
    const file = screen.getByRole('treeitem', { name: '회의록' });
    expect(folder).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(page.getByText('회의록', { exact: true }), { button: 'right' });
    await expect.element(page.getByRole('menu', { name: '회의록 명령' })).toBeVisible();
    expect(document.querySelectorAll('[role="menu"][data-open]')).toHaveLength(1);
    expect(screen.queryByRole('menuitem', { name: '새 파일' })).not.toBeInTheDocument();
    expect(folder).toHaveAttribute('aria-selected', 'true');
    expect(file).toHaveAttribute('aria-selected', 'false');
    expect(tree.getAttribute('aria-activedescendant')).toBe(file.id);
    await userEvent.keyboard('[Home][Enter]');
    await expect.element(page.getByRole('status')).toHaveTextContent('회의록: 파일 이름 변경');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect.poll(() => document.activeElement).toBe(tree);
    expect(tree.getAttribute('aria-activedescendant')).toBe(file.id);

    await userEvent.click(page.getByText('문서 폴더', { exact: true }), { button: 'right' });
    await expect.element(page.getByRole('menu', { name: '문서 폴더 명령' })).toBeVisible();
    expect(document.querySelectorAll('[role="menu"][data-open]')).toHaveLength(1);
    expect(screen.queryByRole('menuitem', { name: '복제' })).not.toBeInTheDocument();
    await userEvent.keyboard('[Escape]');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect.poll(() => document.activeElement).toBe(tree);
    await userEvent.keyboard('[ArrowDown][Space][Tab]');
    await expect.element(page.getByRole('button', { name: '회의록 작업 더 보기' })).toHaveFocus();
    await userEvent.keyboard('[Enter]');
    await expect.element(page.getByRole('menu', { name: '회의록 명령' })).toBeVisible();
    await userEvent.keyboard('[End][Enter]');
    await expect.element(page.getByRole('status')).toHaveTextContent('회의록: 복제');
  });

  it('keeps disclosure separate and opens only the touched row with adequate touch targets', async () => {
    render(<ContextExample />);
    const tree = screen.getByRole('tree', { name: '문서 탐색' });
    const folder = screen.getByRole('treeitem', { name: '문서 폴더' });
    const disclosure = folder.querySelector<HTMLElement>('[data-city-tree-view-disclosure]')!;
    const session = cdp();
    await session.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    let touching = false;
    try {
      await expect.poll(() => disclosure.getBoundingClientRect().width).toBeGreaterThanOrEqual(44);
      const frame = window.frameElement?.getBoundingClientRect();
      const pointFor = (element: HTMLElement) => {
        const bounds = element.getBoundingClientRect();
        return {
          x: bounds.left + bounds.width / 2 + (frame?.left ?? 0),
          y: bounds.top + bounds.height / 2 + (frame?.top ?? 0),
        };
      };
      const point = pointFor(disclosure);
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      touching = true;
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      touching = false;
      await expect.poll(() => folder.getAttribute('aria-expanded')).toBe('false');
      expect(folder).toHaveAttribute('aria-selected', 'true');
      expect(tree.getAttribute('aria-activedescendant')).toBe(folder.id);
      await userEvent.click(page.getByText('문서 폴더', { exact: true }));
      await userEvent.keyboard('[ArrowRight]');
      const file = screen.getByRole('treeitem', { name: '회의록' });
      const row = file.querySelector<HTMLElement>('[data-city-tree-view-row]')!;
      expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [pointFor(row)],
      });
      touching = true;
      await expect
        .element(page.getByRole('menu', { name: '회의록 명령' }), { timeout: 2000 })
        .toBeVisible();
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      touching = false;
      expect(document.querySelectorAll('[role="menu"][data-open]')).toHaveLength(1);
      expect(folder).toHaveAttribute('aria-selected', 'true');
      expect(file).toHaveAttribute('aria-selected', 'false');
      await userEvent.keyboard('[Escape]');
      await expect.poll(() => document.activeElement).toBe(tree);
    } finally {
      if (touching)
        await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    }
  });
});
