"use client";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Separator } from "@/shared/ui/separator";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  isConfirming?: boolean;
  destructive?: boolean;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  isConfirming = false,
  destructive = false,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[416px] gap-0 overflow-hidden p-0">
        <DialogHeader className="px-6 py-5">
          <DialogTitle className="text-body-large-bold text-zinc-900">
            {title}
          </DialogTitle>
        </DialogHeader>

        <Separator />

        <div className="flex flex-col gap-8 p-4">
          <DialogDescription className="text-body-medium px-2 pt-4 text-zinc-800">
            {description}
          </DialogDescription>

          <div className="flex justify-end gap-2 pt-4">
            <DialogClose
              render={
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 w-30 rounded-xl"
                  disabled={isConfirming}
                />
              }
            >
              {cancelLabel}
            </DialogClose>
            <Button
              variant="primary"
              size="lg"
              className={cn(
                "h-12 w-30 rounded-xl",
                destructive &&
                  "bg-destructive text-white hover:bg-destructive/90",
              )}
              onClick={onConfirm}
              disabled={isConfirming}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
