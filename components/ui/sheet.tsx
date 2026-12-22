"use client";
// shadcn/ui Sheet composition, adapted to the site's shared glass and focus styles.
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export function SheetContent({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="overlay" />
      <Dialog.Content className="sheet glass" aria-describedby={undefined}>
        <div className="sheetHead">
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Close className="icon" aria-label="Close">
            <X />
          </Dialog.Close>
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
