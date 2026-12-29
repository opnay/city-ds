'use client';

import * as React from 'react';
import { useRender } from '@base-ui/react/use-render';
import { ChevronDown, ChevronRight } from 'lucide-react';

import { cn } from '../../lib/cn.js';
import type { Density } from '../../types.js';
import { useDensity } from '../density-provider/index.js';

export interface TreeViewItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  children?: readonly TreeViewItem[];
  disabled?: boolean;
}

export type TreeViewSelectionMode = 'none' | 'single' | 'multiple';

export interface TreeViewItemState {
  expanded: boolean;
  selected: boolean;
  active: boolean;
  disabled: boolean;
  branch: boolean;
}

export interface TreeViewRootProps extends Omit<
  useRender.ComponentProps<'div'>,
  'children' | 'className'
> {
  items: readonly TreeViewItem[];
  density?: Density;
  className?: string;
  selectionMode?: TreeViewSelectionMode;
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onExpandedIdsChange?: (ids: string[]) => void;
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  onItemActivate?: (item: TreeViewItem) => void;
  renderItem?: (
    item: TreeViewItem,
    state: TreeViewItemState,
    row: React.ReactElement,
  ) => React.ReactNode;
}

interface Entry {
  item: TreeViewItem;
  parentId: string | undefined;
  disabled: boolean;
  level: number;
  position: number;
  size: number;
}

function indexTree(items: readonly TreeViewItem[], expanded: Set<string>) {
  const byId = new Map<string, Entry>();
  const visible: Entry[] = [];
  function visit(
    nodes: readonly TreeViewItem[],
    shown: boolean,
    level: number,
    parentId?: string,
    parentDisabled = false,
  ) {
    nodes.forEach((item, index) => {
      const entry = {
        item,
        parentId,
        disabled: parentDisabled || Boolean(item.disabled),
        level,
        position: index + 1,
        size: nodes.length,
      };
      byId.set(item.id, entry);
      if (shown) visible.push(entry);
      if (item.children)
        visit(item.children, shown && expanded.has(item.id), level + 1, item.id, entry.disabled);
    });
  }

  visit(items, true, 1);
  return { byId, visible };
}

function useIds(
  value: readonly string[] | undefined,
  initialValue: readonly string[] | undefined,
  onChange: ((ids: string[]) => void) | undefined,
) {
  const [internal, setInternal] = React.useState<readonly string[]>(initialValue ?? []);
  return [
    value ?? internal,
    (ids: string[]) => {
      if (value === undefined) setInternal(ids);
      onChange?.(ids);
    },
  ] as const;
}

const rowDensity: Record<Density, string> = {
  comfortable: 'min-h-8 gap-2 px-2 py-1 text-sm',
  compact: 'min-h-7 gap-1.5 px-1.5 py-0.5 text-xs',
};

export const TreeViewRoot = React.forwardRef<HTMLDivElement, TreeViewRootProps>(
  function TreeViewRoot(
    {
      items,
      density: densityProp,
      selectionMode = 'single',
      expandedIds,
      defaultExpandedIds,
      onExpandedIdsChange,
      selectedIds,
      defaultSelectedIds,
      onSelectedIdsChange,
      onItemActivate,
      renderItem,
      onKeyDown,
      className,
      render,
      ...props
    },
    ref,
  ) {
    const density = useDensity(densityProp);
    const root = React.useRef<HTMLDivElement>(null);
    const id = React.useId();
    const [expandedValues, setExpanded] = useIds(
      expandedIds,
      defaultExpandedIds,
      onExpandedIdsChange,
    );
    const [selectedValues, setSelected] = useIds(
      selectedIds,
      defaultSelectedIds,
      onSelectedIdsChange,
    );
    const [activeId, setActiveId] = React.useState<string>();
    const typeahead = React.useRef({ text: '', time: 0 });

    const expanded = new Set(expandedValues);
    const selected = new Set(
      selectionMode === 'none'
        ? []
        : selectionMode === 'single'
          ? selectedValues.slice(0, 1)
          : selectedValues,
    );
    const { byId, visible } = indexTree(items, expanded);
    const visibleIds = new Set(visible.map(({ item }) => item.id));
    let active = activeId;
    while (active !== undefined && !visibleIds.has(active)) active = byId.get(active)?.parentId;
    active ??= visible.find(({ item }) => selected.has(item.id))?.item.id ?? visible[0]?.item.id;

    const elementId = (itemId: string) => `${id}-${encodeURIComponent(itemId)}`;
    const toggle = (item: TreeViewItem) => {
      if (byId.get(item.id)?.disabled || !item.children?.length) return;
      const next = expanded.has(item.id)
        ? expandedValues.filter((value) => value !== item.id)
        : [...expandedValues, item.id];
      setExpanded(next);
    };
    const select = (item: TreeViewItem) => {
      if (byId.get(item.id)?.disabled || selectionMode === 'none') return;
      if (selectionMode === 'single') {
        if (!selected.has(item.id)) setSelected([item.id]);
      } else {
        setSelected(
          selected.has(item.id)
            ? selectedValues.filter((value) => value !== item.id)
            : [...selectedValues, item.id],
        );
      }
    };
    const activate = (item: TreeViewItem) => {
      if (byId.get(item.id)?.disabled) return;
      if (onItemActivate) onItemActivate(item);
      else if (item.children?.length) toggle(item);
      else select(item);
    };
    const move = (itemId: string, scroll = false) => {
      setActiveId(itemId);
      if (scroll) {
        root.current?.ownerDocument
          .getElementById(elementId(itemId))
          ?.querySelector('[data-city-tree-view-row]')
          ?.scrollIntoView?.({
            block: 'nearest',
            inline: 'nearest',
          });
      }
    };

    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.target !== event.currentTarget || active === undefined)
        return;

      const entry = byId.get(active);
      if (!entry) return;
      const item = entry.item;
      const index = visible.findIndex(({ item: node }) => node.id === active);
      const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
      const expandKey = rtl ? 'ArrowLeft' : 'ArrowRight';
      const collapseKey = rtl ? 'ArrowRight' : 'ArrowLeft';
      let next: string | undefined;

      switch (event.key) {
        case 'ArrowDown':
          next = visible[index + 1]?.item.id;
          break;
        case 'ArrowUp':
          next = visible[index - 1]?.item.id;
          break;
        case 'Home':
          next = visible[0]?.item.id;
          break;
        case 'End':
          next = visible.at(-1)?.item.id;
          break;
        case expandKey:
          if (item.children?.length && !entry.disabled) {
            if (expanded.has(item.id)) next = item.children[0]?.id;
            else toggle(item);
          }
          break;
        case collapseKey:
          if (item.children?.length && expanded.has(item.id) && !entry.disabled) toggle(item);
          else next = entry.parentId;
          break;
        case ' ':
          if (selectionMode !== 'none') select(item);
          break;
        case 'Enter':
          activate(item);
          break;
        default: {
          if (
            event.key.length !== 1 ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.nativeEvent.isComposing
          )
            return;
          const now = Date.now();
          const key = event.key.toLocaleLowerCase();
          const previous = now - typeahead.current.time < 500 ? typeahead.current.text : '';
          const text = previous + key;
          typeahead.current = { text, time: now };
          const query = text.replaceAll(key, '') === '' ? key : text;
          const ordered = [...visible.slice(index + 1), ...visible.slice(0, index + 1)];
          next = ordered.find(({ item: node }) => node.label.toLocaleLowerCase().startsWith(query))
            ?.item.id;
          break;
        }
      }
      event.preventDefault();
      if (next !== undefined) move(next, true);
    }

    function renderNodes(): React.ReactNode {
      return visible.map(({ item, level, position, size, disabled }) => {
        const state: TreeViewItemState = {
          branch: Boolean(item.children?.length),
          expanded: Boolean(item.children?.length && expanded.has(item.id)),
          selected: selected.has(item.id),
          active: active === item.id,
          disabled,
        };
        const row = (
          <div
            data-city-tree-view-row=""
            data-active={state.active ? '' : undefined}
            data-selected={state.selected ? '' : undefined}
            data-disabled={state.disabled ? '' : undefined}
            className={cn(
              'rounded-city-xs text-city-foreground flex min-w-0 cursor-default items-center select-none',
              'hover:bg-city-muted data-[selected]:bg-city-accent data-[selected]:text-city-accent-foreground data-[selected]:hover:bg-city-accent-hover data-[disabled]:opacity-45',
              'group-focus-visible/city-tree-view:data-[active]:ring-city-ring group-focus-visible/city-tree-view:data-[active]:ring-2 group-focus-visible/city-tree-view:data-[active]:ring-inset',
              rowDensity[density],
            )}
            onPointerDown={(event) => {
              if (event.button !== 0 && event.button !== 2) return;
              move(item.id);
              root.current?.focus({ preventScroll: true });
            }}
            onClick={(event) => {
              if (event.button !== 0 || event.detail > 1 || state.disabled) return;
              move(item.id);
              root.current?.focus({ preventScroll: true });
              if ((event.target as Element).closest('[data-city-tree-view-disclosure]'))
                toggle(item);
              else if (selectionMode === 'none') activate(item);
              else select(item);
            }}
            onDoubleClick={(event) => {
              if (
                selectionMode === 'single' &&
                !(event.target as Element).closest('[data-city-tree-view-disclosure]')
              )
                activate(item);
            }}
          >
            <span
              aria-hidden="true"
              data-city-tree-view-disclosure-slot=""
              data-city-tree-view-disclosure={state.branch ? '' : undefined}
              className="flex size-4 shrink-0 items-center justify-center text-city-muted-foreground"
            >
              {state.branch &&
                (state.expanded ? (
                  <ChevronDown size={16} />
                ) : (
                  <ChevronRight size={16} className="rtl:rotate-180" />
                ))}
            </span>
            {item.icon && (
              <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center">
                {item.icon}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
          </div>
        );
        return (
          <div
            key={item.id}
            id={elementId(item.id)}
            role="treeitem"
            aria-label={item.label}
            aria-level={level}
            aria-posinset={position}
            aria-setsize={size}
            style={{ paddingInlineStart: `calc(var(--city-space-4) * ${level - 1})` }}
            aria-expanded={state.branch ? state.expanded : undefined}
            aria-selected={selectionMode === 'none' ? undefined : state.selected}
            aria-disabled={state.disabled || undefined}
            data-city-tree-view-item=""
          >
            {renderItem ? renderItem(item, state, row) : row}
          </div>
        );
      });
    }

    return useRender({
      defaultTagName: 'div',
      ref: [root, ref],
      render,
      props: {
        ...props,
        role: 'tree',
        tabIndex: 0,
        'aria-activedescendant': active === undefined ? undefined : elementId(active),
        'aria-multiselectable': selectionMode === 'multiple' ? true : undefined,
        'data-city-tree-view': '',
        'data-city-density': density,
        className: cn(
          'group/city-tree-view text-city-foreground w-full min-w-0 outline-none',
          'focus-visible:ring-city-ring focus-visible:ring-2 [&:has([data-city-tree-view-item])]:focus-visible:ring-0',
          className,
        ),
        onKeyDown: handleKeyDown,
        children: renderNodes(),
      },
    });
  },
);

TreeViewRoot.displayName = 'TreeView.Root';

export const TreeView = { Root: TreeViewRoot };
