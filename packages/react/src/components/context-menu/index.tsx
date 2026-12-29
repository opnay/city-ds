'use client';

import * as React from 'react';
import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';
import type {
  ContextMenuPositionerProps as BaseContextMenuPositionerProps,
  ContextMenuRootProps as BaseContextMenuRootProps,
  ContextMenuTriggerProps as BaseContextMenuTriggerProps,
} from '@base-ui/react/context-menu';

import type { Density } from '../../types.js';
import { useDensity } from '../density-provider/index.js';
import { MenuDensityContext } from '../menu/density-context.js';
import { Menu } from '../menu/index.js';

export type {
  MenuArrowProps as ContextMenuArrowProps,
  MenuBackdropProps as ContextMenuBackdropProps,
  MenuCheckboxItemIndicatorProps as ContextMenuCheckboxItemIndicatorProps,
  MenuCheckboxItemProps as ContextMenuCheckboxItemProps,
  MenuGroupLabelProps as ContextMenuGroupLabelProps,
  MenuGroupProps as ContextMenuGroupProps,
  MenuItemProps as ContextMenuItemProps,
  MenuItemVariant as ContextMenuItemVariant,
  MenuLinkItemProps as ContextMenuLinkItemProps,
  MenuPopupProps as ContextMenuPopupProps,
  MenuPortalProps as ContextMenuPortalProps,
  MenuRadioGroupProps as ContextMenuRadioGroupProps,
  MenuRadioItemIndicatorProps as ContextMenuRadioItemIndicatorProps,
  MenuRadioItemProps as ContextMenuRadioItemProps,
  MenuScrollUpIndicatorProps as ContextMenuScrollUpIndicatorProps,
  MenuScrollUpIndicatorState as ContextMenuScrollUpIndicatorState,
  MenuSeparatorProps as ContextMenuSeparatorProps,
  MenuSubmenuRootProps as ContextMenuSubmenuRootProps,
  MenuSubmenuTriggerProps as ContextMenuSubmenuTriggerProps,
} from '../menu/index.js';

export type ContextMenuRootProps = BaseContextMenuRootProps & { density?: Density };
export type ContextMenuTriggerProps = BaseContextMenuTriggerProps;
export type ContextMenuPositionerProps = BaseContextMenuPositionerProps;

export function ContextMenuRoot({ density: densityProp, ...props }: ContextMenuRootProps) {
  const density = useDensity(densityProp);

  return (
    <MenuDensityContext.Provider value={density}>
      <BaseContextMenu.Root {...props} />
    </MenuDensityContext.Provider>
  );
}

ContextMenuRoot.displayName = 'ContextMenu.Root';

export const ContextMenuTrigger = BaseContextMenu.Trigger;

// Base UI ContextMenu shares these primitives with Menu, including its pointer-aware
// Positioner. Reuse the City wrappers to retain the same visual and density behavior.
export const ContextMenuPortal = Menu.Portal;
export const ContextMenuBackdrop = Menu.Backdrop;
export const ContextMenuPositioner: React.ForwardRefExoticComponent<
  ContextMenuPositionerProps & React.RefAttributes<HTMLDivElement>
> = Menu.Positioner;
export const ContextMenuPopup = Menu.Popup;
export const ContextMenuItem = Menu.Item;
export const ContextMenuLinkItem = Menu.LinkItem;
export const ContextMenuCheckboxItem = Menu.CheckboxItem;
export const ContextMenuCheckboxItemIndicator = Menu.CheckboxItemIndicator;
export const ContextMenuRadioGroup = Menu.RadioGroup;
export const ContextMenuRadioItem = Menu.RadioItem;
export const ContextMenuRadioItemIndicator = Menu.RadioItemIndicator;
export const ContextMenuGroup = Menu.Group;
export const ContextMenuGroupLabel = Menu.GroupLabel;
export const ContextMenuSeparator = Menu.Separator;
export const ContextMenuSubmenuRoot = Menu.SubmenuRoot;
export const ContextMenuSubmenuTrigger = Menu.SubmenuTrigger;
export const ContextMenuArrow = Menu.Arrow;
export const ContextMenuScrollUpIndicator = Menu.ScrollUpIndicator;

export const ContextMenu = {
  Root: ContextMenuRoot,
  Trigger: ContextMenuTrigger,
  Portal: ContextMenuPortal,
  Backdrop: ContextMenuBackdrop,
  Positioner: ContextMenuPositioner,
  Popup: ContextMenuPopup,
  Item: ContextMenuItem,
  LinkItem: ContextMenuLinkItem,
  CheckboxItem: ContextMenuCheckboxItem,
  CheckboxItemIndicator: ContextMenuCheckboxItemIndicator,
  RadioGroup: ContextMenuRadioGroup,
  RadioItem: ContextMenuRadioItem,
  RadioItemIndicator: ContextMenuRadioItemIndicator,
  Group: ContextMenuGroup,
  GroupLabel: ContextMenuGroupLabel,
  Separator: ContextMenuSeparator,
  SubmenuRoot: ContextMenuSubmenuRoot,
  SubmenuTrigger: ContextMenuSubmenuTrigger,
  Arrow: ContextMenuArrow,
  ScrollUpIndicator: ContextMenuScrollUpIndicator,
};
