import { createRef } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ContextMenu as RootContextMenu } from '../../src';
import { ContextMenu } from '../../src/components/context-menu';
import { DensityProvider } from '../../src/components/density-provider';
import { Menu } from '../../src/components/menu';

describe('ContextMenu', () => {
  it('exports the public namespace and shares Menu items and styling without sharing the triggers', () => {
    expect(RootContextMenu).toBe(ContextMenu);
    expect(ContextMenu.Trigger).not.toBe(Menu.Trigger);
    expect(ContextMenu.Popup).toBe(Menu.Popup);
    expect(ContextMenu.Item).toBe(Menu.Item);
    expect(ContextMenu.SubmenuTrigger).toBe(Menu.SubmenuTrigger);
  });

  it('opens on context-menu events, not primary click, and forwards render, state class names and refs', async () => {
    const user = userEvent.setup();
    const triggerRef = createRef<HTMLDivElement>();
    const onOpenChange = vi.fn();
    const onDelete = vi.fn();

    render(
      <ContextMenu.Root onOpenChange={onOpenChange}>
        <ContextMenu.Trigger
          aria-label="Project"
          className={({ open }) => (open ? 'menu-open' : 'menu-closed')}
          ref={triggerRef}
          render={<div data-testid="file" />}
          role="group"
          tabIndex={0}
        >
          project.txt
        </ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Positioner className="custom-positioner">
            <ContextMenu.Popup finalFocus={triggerRef}>
              <ContextMenu.Item onClick={onDelete} variant="destructive">
                Delete
              </ContextMenu.Item>
              <ContextMenu.Item disabled>Unavailable</ContextMenu.Item>
            </ContextMenu.Popup>
          </ContextMenu.Positioner>
        </ContextMenu.Portal>
      </ContextMenu.Root>,
    );
    const trigger = screen.getByRole('group', { name: 'Project' });
    expect(triggerRef.current).toBe(trigger);
    expect(trigger).toHaveClass('menu-closed');
    await user.click(trigger);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    expect(fireEvent.contextMenu(trigger, { clientX: 150, clientY: 120 })).toBe(false);
    expect(await screen.findByRole('menu')).toBeVisible();
    expect(trigger).toHaveClass('menu-open');
    expect(screen.getByRole('menu').parentElement).toHaveClass('z-50', 'custom-positioner');
    expect(onOpenChange).toHaveBeenCalledWith(
      true,
      expect.objectContaining({ reason: 'trigger-press' }),
    );
    const deleteItem = screen.getByRole('menuitem', { name: 'Delete' });
    expect(deleteItem).toHaveClass('text-city-destructive');
    expect(screen.getByRole('menuitem', { name: 'Unavailable' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onDelete).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('inherits density and retains menu checkbox, radio, link, separator and scroll indicator behavior', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onValueChange = vi.fn();

    render(
      <DensityProvider density="compact">
        <ContextMenu.Root>
          <ContextMenu.Trigger>View options</ContextMenu.Trigger>
          <ContextMenu.Portal>
            <ContextMenu.Positioner>
              <ContextMenu.Popup>
                <ContextMenu.ScrollUpIndicator data-testid="scroll-up" />
                <ContextMenu.Group>
                  <ContextMenu.GroupLabel>Options</ContextMenu.GroupLabel>
                  <ContextMenu.CheckboxItem onCheckedChange={onCheckedChange}>
                    <ContextMenu.CheckboxItemIndicator />
                    Archived
                  </ContextMenu.CheckboxItem>
                  <ContextMenu.RadioGroup defaultValue="list" onValueChange={onValueChange}>
                    <ContextMenu.RadioItem value="list">
                      <ContextMenu.RadioItemIndicator />
                      List
                    </ContextMenu.RadioItem>
                    <ContextMenu.RadioItem value="grid">
                      <ContextMenu.RadioItemIndicator />
                      Grid
                    </ContextMenu.RadioItem>
                  </ContextMenu.RadioGroup>
                </ContextMenu.Group>
                <ContextMenu.Separator />
                <ContextMenu.LinkItem href="#help">Help</ContextMenu.LinkItem>
              </ContextMenu.Popup>
            </ContextMenu.Positioner>
          </ContextMenu.Portal>
        </ContextMenu.Root>
      </DensityProvider>,
    );
    fireEvent.contextMenu(screen.getByText('View options'));
    const menu = await screen.findByRole('menu');
    expect(menu).toHaveAttribute('data-city-density', 'compact');
    expect(menu).toHaveClass('p-0.5', 'text-xs');
    expect(within(menu).getByText('Options')).toHaveClass('text-2xs');
    const checkbox = within(menu).getByRole('menuitemcheckbox', { name: 'Archived' });
    expect(checkbox).toHaveClass('min-h-7', 'pl-7');
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(
      true,
      expect.objectContaining({ reason: 'item-press' }),
    );
    const grid = within(menu).getByRole('menuitemradio', { name: 'Grid' });
    await user.click(grid);
    expect(grid).toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith(
      'grid',
      expect.objectContaining({ reason: 'item-press' }),
    );
    expect(within(menu).getByRole('menuitem', { name: 'Help' })).toHaveAttribute('href', '#help');
    expect(within(menu).getByRole('separator')).toHaveClass('my-0.5');
    fireEvent.scroll(menu, { target: { scrollTop: 16 } });
    expect(within(menu).getByTestId('scroll-up')).toHaveAttribute('data-visible');
    expect(menu).toBeVisible();
  });

  it('lets the owner control opening and closing', async () => {
    const onOpenChange = vi.fn();
    function Controlled({ open }: { open: boolean }) {
      return (
        <ContextMenu.Root open={open} onOpenChange={onOpenChange}>
          <ContextMenu.Trigger>Controlled region</ContextMenu.Trigger>
          <ContextMenu.Portal>
            <ContextMenu.Positioner>
              <ContextMenu.Popup>
                <ContextMenu.Item>Open</ContextMenu.Item>
              </ContextMenu.Popup>
            </ContextMenu.Positioner>
          </ContextMenu.Portal>
        </ContextMenu.Root>
      );
    }

    const user = userEvent.setup();
    const { rerender } = render(<Controlled open={false} />);
    fireEvent.contextMenu(screen.getByText('Controlled region'));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    rerender(<Controlled open />);
    expect(await screen.findByRole('menu')).toBeVisible();
    await user.click(screen.getByRole('menuitem', { name: 'Open' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());
    expect(screen.getByRole('menu')).toBeVisible();
    rerender(<Controlled open={false} />);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('does not suppress the native context menu if disabled', () => {
    const onOpenChange = vi.fn();
    render(
      <ContextMenu.Root disabled onOpenChange={onOpenChange}>
        <ContextMenu.Trigger>Disabled region</ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Positioner>
            <ContextMenu.Popup>
              <ContextMenu.Item>Open</ContextMenu.Item>
            </ContextMenu.Popup>
          </ContextMenu.Positioner>
        </ContextMenu.Portal>
      </ContextMenu.Root>,
    );
    expect(fireEvent.contextMenu(screen.getByText('Disabled region'))).toBe(true);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('supports nested menu commands and explicit root density', async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    render(
      <DensityProvider density="compact">
        <ContextMenu.Root density="comfortable">
          <ContextMenu.Trigger tabIndex={0}>File</ContextMenu.Trigger>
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
        </ContextMenu.Root>
      </DensityProvider>,
    );

    const trigger = screen.getByText('File');
    trigger.focus();
    fireEvent.contextMenu(trigger);
    const copy = await screen.findByRole('menuitem', { name: 'Copy' });
    expect(copy).toHaveClass('min-h-8');
    await user.hover(copy);
    const copyPath = await screen.findByRole('menuitem', { name: 'Copy path' });
    expect(copyPath).toHaveAttribute('data-city-density', 'comfortable');
    copyPath.focus();
    await user.keyboard('{Enter}');
    expect(onCopy).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });
});
