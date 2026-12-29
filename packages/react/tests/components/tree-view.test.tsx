import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { TreeView, type TreeViewItem } from '../../src/components/tree-view/index.js';

const items: TreeViewItem[] = [
  {
    id: 'src',
    label: 'Source',
    children: [
      { id: 'app', label: 'App.tsx' },
      { id: 'api', label: 'Api.tsx' },
      { id: 'lock', label: 'Locked', disabled: true },
    ],
  },
  { id: 'readme', label: 'Readme' },
];

function active(tree = screen.getByRole('tree')) {
  const id = tree.getAttribute('aria-activedescendant');
  return id ? document.getElementById(id) : null;
}

describe('TreeView', () => {
  it('supports tree navigation, typeahead, selection, and activation without selecting on focus', async () => {
    const user = userEvent.setup();
    const onItemActivate = vi.fn();
    render(<TreeView.Root items={items} aria-label="Files" onItemActivate={onItemActivate} />);
    const tree = screen.getByRole('tree', { name: 'Files' });
    const source = screen.getByRole('treeitem', { name: 'Source' });
    expect(source).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('treeitem', { name: 'App.tsx' })).not.toBeInTheDocument();

    await user.tab();
    expect(tree).toHaveFocus();
    expect(active()).toBe(source);
    await user.keyboard('{ArrowRight}');
    expect(source).toHaveAttribute('aria-expanded', 'true');
    const app = screen.getByRole('treeitem', { name: 'App.tsx' });
    const api = screen.getByRole('treeitem', { name: 'Api.tsx' });
    expect(app).toHaveAttribute('aria-level', '2');
    expect(api).toHaveAttribute('aria-posinset', '2');
    expect(api).toHaveAttribute('aria-setsize', '3');
    expect(source).toHaveAccessibleName('Source');
    expect(app.parentElement).toBe(tree);
    await user.keyboard('{ArrowRight}');
    expect(active()).toBe(app);
    expect(app).toHaveAttribute('aria-selected', 'false');
    await user.keyboard(' ');
    expect(app).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowDown}');
    expect(active()).toBe(api);
    expect(api).toHaveAttribute('aria-selected', 'false');
    await user.keyboard('{Enter}');
    expect(onItemActivate).toHaveBeenCalledWith(items[0]?.children?.[1]);
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(active()).toBe(source);
    expect(source).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{End}');
    expect(active()).toBe(screen.getByRole('treeitem', { name: 'Readme' }));
    await user.keyboard('{Home}{ArrowRight}a');
    expect(active()).toBe(screen.getByRole('treeitem', { name: 'App.tsx' }));
    await user.keyboard('a');
    expect(active()).toBe(screen.getByRole('treeitem', { name: 'Api.tsx' }));
    await user.keyboard('{ArrowDown} {Enter}');
    const locked = screen.getByRole('treeitem', { name: 'Locked' });
    expect(active()).toBe(locked);
    expect(locked).toHaveAttribute('aria-disabled', 'true');
    expect(locked).toHaveAttribute('aria-selected', 'false');
    expect(onItemActivate).toHaveBeenCalledTimes(1);
  });

  it('keeps disclosure separate from selection and activation, with controlled expansion', async () => {
    const user = userEvent.setup();
    const onExpandedIdsChange = vi.fn();
    const onSelectedIdsChange = vi.fn();
    const onItemActivate = vi.fn();
    const { rerender } = render(
      <TreeView.Root
        items={items}
        aria-label="Files"
        expandedIds={[]}
        selectedIds={['readme']}
        onExpandedIdsChange={onExpandedIdsChange}
        onSelectedIdsChange={onSelectedIdsChange}
        onItemActivate={onItemActivate}
      />,
    );
    const source = screen.getByRole('treeitem', { name: 'Source' });
    await user.dblClick(source.querySelector('[data-city-tree-view-disclosure]')!);
    expect(onExpandedIdsChange).toHaveBeenCalledOnce();
    expect(onExpandedIdsChange).toHaveBeenCalledWith(['src']);
    expect(onSelectedIdsChange).not.toHaveBeenCalled();
    expect(onItemActivate).not.toHaveBeenCalled();
    expect(source).toHaveAttribute('aria-expanded', 'false');

    rerender(
      <TreeView.Root
        items={items}
        aria-label="Files"
        expandedIds={['src']}
        selectedIds={['readme']}
        onSelectedIdsChange={onSelectedIdsChange}
      />,
    );
    await user.click(screen.getByText('App.tsx'));
    expect(onSelectedIdsChange).toHaveBeenCalledWith(['app']);
    expect(screen.getByRole('treeitem', { name: 'Readme' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(active()).toBe(screen.getByRole('treeitem', { name: 'App.tsx' }));
    rerender(
      <TreeView.Root items={items} aria-label="Files" expandedIds={[]} selectedIds={['readme']} />,
    );
    expect(active()).toBe(source);
    expect(screen.getByRole('tree')).toHaveFocus();
    rerender(
      <TreeView.Root
        items={items.slice(1)}
        aria-label="Files"
        expandedIds={[]}
        selectedIds={['readme']}
      />,
    );
    expect(active()).toBe(screen.getByRole('treeitem', { name: 'Readme' }));
  });

  it('supports independent multiple selection and preserves hidden selections', async () => {
    const user = userEvent.setup();
    const changes = vi.fn();
    render(
      <TreeView.Root
        items={items}
        aria-label="Files"
        selectionMode="multiple"
        defaultExpandedIds={['src']}
        defaultSelectedIds={['app']}
        onSelectedIdsChange={changes}
      />,
    );
    const tree = screen.getByRole('tree');
    expect(tree).toHaveAttribute('aria-multiselectable', 'true');
    await user.tab();
    expect(active()).toBe(screen.getByRole('treeitem', { name: 'App.tsx' }));
    await user.keyboard('{ArrowDown} ');
    expect(changes).toHaveBeenLastCalledWith(['app', 'api']);
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.queryByRole('treeitem', { name: 'App.tsx' })).not.toBeInTheDocument();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('treeitem', { name: 'App.tsx' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('treeitem', { name: 'Api.tsx' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await user.keyboard('{ArrowRight}{ArrowDown} ');
    expect(changes).toHaveBeenLastCalledWith(['app']);
  });

  it('provides a no-selection mode, supports rendering composition, and has no dangling focus when empty', async () => {
    const user = userEvent.setup();
    const onItemActivate = vi.fn();
    const { rerender } = render(
      <TreeView.Root
        items={items}
        aria-label="Files"
        density="compact"
        selectionMode="none"
        onItemActivate={onItemActivate}
        render={<section />}
        renderItem={(item, _state, row) => <div data-test-scope={item.id}>{row}</div>}
      />,
    );
    const tree = screen.getByRole('tree');
    expect(tree.tagName).toBe('SECTION');
    expect(tree).toHaveAttribute('data-city-density', 'compact');
    const readme = screen.getByRole('treeitem', { name: 'Readme' });
    expect(readme.querySelector('[data-test-scope="readme"]')).not.toBeNull();
    expect(readme).not.toHaveAttribute('aria-selected');
    await user.click(screen.getByText('Readme'));
    expect(onItemActivate).toHaveBeenCalledWith(items[1]);
    rerender(<TreeView.Root items={[]} aria-label="Files" selectionMode="none" />);
    expect(screen.getByRole('tree')).not.toHaveAttribute('aria-activedescendant');
  });

  it('renders an initial accessible tree during SSR with no DOM access', () => {
    const html = renderToString(
      <TreeView.Root items={items} aria-label="Files" defaultExpandedIds={['src']} />,
    );
    expect(html).toContain('role="tree"');
    expect(html).toContain('aria-activedescendant=');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-level="2"');
  });
});
