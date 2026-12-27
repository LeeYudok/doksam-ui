"use client";

import * as React from "react";
import { DotsThreeVerticalIcon } from "@phosphor-icons/react/dist/ssr";
import type { VariantProps } from "class-variance-authority";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type KebabMenuSize = Extract<
  NonNullable<VariantProps<typeof buttonVariants>["size"]>,
  "icon" | "icon-xs" | "icon-sm"
>;

export interface KebabMenuAction {
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  variant?: "default" | "destructive";
  disabled?: boolean;
}

export type KebabMenuItem = KebabMenuAction | "separator";

export interface KebabMenuProps {
  label: string;
  items: KebabMenuItem[];
  align?: "start" | "end";
  size?: KebabMenuSize;
}

function KebabMenu({ label, items, align = "end", size = "icon" }: Readonly<KebabMenuProps>) {
  return (
    <DropdownMenuTrigger>
      <Button type="button" variant="ghost" size={size} aria-label={label}>
        <DotsThreeVerticalIcon weight="bold" />
      </Button>
      <DropdownMenu placement={align === "start" ? "bottom start" : "bottom end"}>
        {items.map((item, index) =>
          item === "separator" ? (
            <DropdownMenuSeparator key={`separator-${index}`} />
          ) : (
            <DropdownMenuItem
              key={item.label}
              id={item.label}
              variant={item.variant}
              isDisabled={item.disabled}
              onAction={() => item.onSelect()}
              textValue={item.label}
            >
              {item.icon}
              {item.label}
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenu>
    </DropdownMenuTrigger>
  );
}

export { KebabMenu };
