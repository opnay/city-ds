import { render } from '@testing-library/react';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import WorkspaceExample from '../../src/docs/components/canvas/examples/workspace';
import WorkflowExample from '../../src/docs/components/graph/examples/workflow';
import StaticDiagramExample from '../../src/docs/components/graph/examples/static-diagram';

function findNode(container: HTMLElement, id: string) {
  return container.querySelector<HTMLElement>(`.react-flow__node[data-id="${id}"]`)!;
}

function zoomValue(container: HTMLElement) {
  return Number(container.querySelector('[aria-label="확대 비율"]')?.textContent?.replace('%', ''));
}

describe('Canvas and Graph browser interaction', () => {
  let previous: [number, number];
  beforeEach(async () => {
    previous = [window.innerWidth, window.innerHeight];
    await page.viewport(1000, 720);
  });
  afterEach(async () => {
    await page.viewport(...previous);
  });
  it.each(['light', 'dark'])('shows grid, selection and edge strokes in %s mode', async (theme) => {
    document.documentElement.dataset.theme = theme;
    const { container } = render(
      <>
        <WorkspaceExample />
        <StaticDiagramExample />
      </>,
    );
    const canvas = container.querySelector('[data-city-canvas-background]')!;
    const dots = getComputedStyle(canvas).backgroundImage;
    expect(dots).toContain('radial-gradient');
    await userEvent.click(page.getByRole('button', { name: '선 격자' }));
    expect(getComputedStyle(canvas).backgroundImage).toContain('linear-gradient');
    await userEvent.click(page.getByRole('button', { name: '격자 숨기기' }));
    expect(getComputedStyle(canvas).backgroundImage).toBe('none');

    const selectedNode = container.querySelector('[data-city-graph-node][data-selected]')!;
    const unselectedNode = container.querySelector('[data-city-graph-node]:not([data-selected])')!;
    expect(getComputedStyle(selectedNode).outlineWidth).toBe('2px');
    expect(getComputedStyle(unselectedNode).outlineStyle).toBe('none');
    const detailed = Array.from(container.querySelectorAll('[data-city-graph-node]')).find((node) =>
      node.querySelector('[data-city-graph-node-body]'),
    )!;
    expect(container.querySelectorAll('[data-city-graph-node]')).toHaveLength(3);
    expect(selectedNode.querySelector('[data-city-graph-node-body]')).toBeNull();
    expect(selectedNode.getBoundingClientRect().width).toBeLessThan(
      detailed.getBoundingClientRect().width,
    );
    expect(selectedNode.getBoundingClientRect().height).toBeLessThan(
      detailed.getBoundingClientRect().height,
    );
    expect(
      getComputedStyle(selectedNode.querySelector('[data-city-graph-node-header]')!)
        .borderBottomWidth,
    ).toBe('0px');
    expect(
      getComputedStyle(detailed.querySelector('[data-city-graph-node-header]')!).borderBottomWidth,
    ).toBe('1px');
    const edge = container.querySelector('[data-city-graph-edge]')!;
    expect(getComputedStyle(edge).strokeWidth).toBe('2px');
    expect(getComputedStyle(edge).stroke).not.toBe('none');
  });

  it.each(['horizontal', 'vertical'] as const)(
    'lays out overlay controls in %s orientation',
    (orientation) => {
      const { container } = render(
        <WorkspaceExample position="bottom-end" orientation={orientation} />,
      );
      const overlay = container.querySelector<HTMLElement>('[data-city-canvas-overlay]')!;
      const buttons = Array.from(overlay.querySelectorAll('button'), (button) =>
        button.getBoundingClientRect(),
      );
      const first = buttons[0]!;
      const second = buttons[1]!;
      expect(getComputedStyle(overlay).flexDirection).toBe(
        orientation === 'horizontal' ? 'row' : 'column',
      );
      expect(overlay).toHaveAttribute('data-position', 'bottom-end');
      if (orientation === 'horizontal') {
        expect(second.x).toBeGreaterThan(first.x);
        expect(second.y).toBe(first.y);
      } else {
        expect(second.x).toBe(first.x);
        expect(second.y).toBeGreaterThan(first.y);
      }
    },
  );

  it('moves and connects real nodes with the engine and changes zoom through the toolbar', async () => {
    const { container } = render(
      <div style={{ width: 800 }}>
        <WorkflowExample />
      </div>,
    );
    await expect.poll(() => container.querySelectorAll('.react-flow__node').length).toBe(3);
    await expect.poll(() => container.querySelectorAll('.react-flow__edge').length).toBe(1);
    const process = findNode(container, 'process');
    const finish = findNode(container, 'finish');
    const finishHeader = finish.querySelector('[data-city-graph-node-header]')!;
    expect(finish.querySelector('[data-city-graph-node-body]')).toBeNull();
    expect(getComputedStyle(finishHeader).borderBottomWidth).toBe('0px');
    expect(finish.getBoundingClientRect().height).toBeLessThan(
      process.getBoundingClientRect().height,
    );
    const location = process.style.transform;
    const rect = process.getBoundingClientRect();

    await userEvent.pointer([
      { target: process, keys: '[MouseLeft>]' },
      { coords: { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 + 24 } },
      { coords: { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 + 45 } },
      '[/MouseLeft]',
    ]);
    await expect.poll(() => process.style.transform).not.toBe(location);
    const { m41: x, m42: y } = new DOMMatrixReadOnly(process.style.transform);
    expect(x % 20).toBe(0);
    expect(y % 20).toBe(0);
    expect(y).toBeGreaterThan(0);
    const background = container.querySelector('.react-flow__background pattern');
    expect(background).not.toBeNull();
    const gridWidth = Number(background?.getAttribute('width'));
    const gridHeight = Number(background?.getAttribute('height'));
    expect(gridWidth).toBeCloseTo(gridHeight);
    expect(Math.abs(gridWidth - (20 * zoomValue(container)) / 100)).toBeLessThan(0.2);
    await expect
      .element(page.getByRole('status', { name: '선택 상태' }))
      .toHaveTextContent('1개 노드 선택');
    expect(process.querySelector('[data-city-graph-node]')).toHaveAttribute('data-selected');
    expect(process.querySelectorAll('.city-graph-resize-handle').length).toBeGreaterThan(0);

    const source = process.querySelector<HTMLElement>('.react-flow__handle.source')!;
    const target = finish.querySelector<HTMLElement>('.react-flow__handle.target')!;
    const sourceRect = source.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const sourcePoint = {
      x: sourceRect.x + sourceRect.width / 2,
      y: sourceRect.y + sourceRect.height / 2,
    };
    const targetPoint = {
      x: targetRect.x + targetRect.width / 2,
      y: targetRect.y + targetRect.height / 2,
    };
    expect(document.elementFromPoint(sourcePoint.x, sourcePoint.y)).toBe(source);
    await userEvent.pointer([
      { coords: sourcePoint, keys: '[MouseLeft>]' },
      {
        coords: { x: (sourcePoint.x + targetPoint.x) / 2, y: (sourcePoint.y + targetPoint.y) / 2 },
      },
      { coords: targetPoint },
      { coords: targetPoint, keys: '[/MouseLeft]' },
    ]);
    await expect
      .poll(() => container.querySelectorAll('.react-flow__edge').length, { timeout: 2000 })
      .toBe(2);
    expect(source).toHaveAttribute('data-connected');
    expect(target).toHaveAttribute('data-connected');

    const previousZoom = zoomValue(container);
    await userEvent.click(page.getByRole('button', { name: '확대', exact: true }));
    await expect.poll(() => zoomValue(container)).toBeGreaterThan(previousZoom);
    await userEvent.click(page.getByRole('button', { name: '축소', exact: true }));
    await expect.poll(() => zoomValue(container)).toBe(previousZoom);
    expect(container.querySelector('.react-flow__minimap svg title')).toHaveTextContent(
      '워크플로 미니맵',
    );
    const handle = process.querySelector<HTMLElement>('.city-graph-resize-handle.bottom.right')!;
    const handleRect = handle.getBoundingClientRect();
    const originalWidth = process.getBoundingClientRect().width;
    const handlePoint = {
      x: handleRect.x + handleRect.width / 2,
      y: handleRect.y + handleRect.height / 2,
    };
    await userEvent.pointer([
      { coords: handlePoint, keys: '[MouseLeft>]' },
      { coords: { x: handlePoint.x + 24, y: handlePoint.y + 16 } },
      '[/MouseLeft]',
    ]);
    await expect.poll(() => process.getBoundingClientRect().width).toBeGreaterThan(originalWidth);

    const viewport = container.querySelector<HTMLElement>('.react-flow__viewport')!;
    const originalTransform = viewport.style.transform;
    await userEvent.click(page.getByRole('button', { name: '이동 도구' }));
    await userEvent.pointer([
      { coords: { x: 400, y: 310 }, keys: '[MouseLeft>]' },
      { coords: { x: 450, y: 315 } },
      '[/MouseLeft]',
    ]);
    await expect.poll(() => viewport.style.transform).not.toBe(originalTransform);
  });

  it('supports keyboard movement, multiple selection and an accessible connection action', async () => {
    const { container } = render(
      <div style={{ width: 800 }}>
        <WorkflowExample />
      </div>,
    );
    await expect.poll(() => container.querySelectorAll('.react-flow__edge').length).toBe(1);
    const process = findNode(container, 'process');
    const finish = findNode(container, 'finish');
    process.focus();
    await userEvent.keyboard('[Enter]');
    await expect
      .element(page.getByRole('status', { name: '선택 상태' }))
      .toHaveTextContent('1개 노드 선택');
    const originalLocation = process.style.transform;
    await userEvent.keyboard('[ArrowDown]');
    await expect.poll(() => process.style.transform).not.toBe(originalLocation);
    await userEvent.fill(page.getByRole('textbox', { name: '노드 이름' }), '검증');
    await expect.poll(() => process.getAttribute('aria-label')).toBe('검증 노드');
    await userEvent.click(page.elementLocator(process));
    await userEvent.keyboard('[ShiftLeft>]');
    await userEvent.click(page.elementLocator(finish));
    await userEvent.keyboard('[/ShiftLeft]');
    await expect
      .element(page.getByRole('status', { name: '선택 상태' }))
      .toHaveTextContent('2개 노드 선택');
    await userEvent.click(page.getByRole('button', { name: '검증에서 완료로 연결' }));
    await expect
      .poll(() => container.querySelectorAll('.react-flow__edge').length, { timeout: 2000 })
      .toBe(2);
  });
});
