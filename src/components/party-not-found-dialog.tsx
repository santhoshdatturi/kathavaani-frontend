import { useEffect, useId, useRef } from "react";
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  SearchXIcon,
  TruckIcon,
  UserPlusIcon,
  UserSearchIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/format";
import type { LedgerTransactionType } from "@/lib/validations/transaction";

interface PartyNotFoundDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  partyKind: "customer" | "supplier";
  query: string | null;
  amount: string | null;
  transactionType: LedgerTransactionType | null;
  onCreateNew: () => void;
}

function getTransactionLabel(type: LedgerTransactionType): string {
  switch (type) {
    case "credit_given":
      return "Credit given";
    case "payment_received":
      return "Payment received";
    case "credit_received":
      return "Credit owed";
    case "payment_made":
      return "Payment made";
  }
}

export function PartyNotFoundDialog({
  open,
  onOpenChange,
  partyKind,
  query,
  amount,
  transactionType,
  onCreateNew,
}: PartyNotFoundDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const isSupplier = partyKind === "supplier";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleDialogClose() {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = "";
    }
    onOpenChange(false);
  }

  const isCreditSide = transactionType === "credit_given" || transactionType === "credit_received";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleDialogClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-lg backdrop:bg-background/75 backdrop:backdrop-blur-xs"
    >
      <div className="flex justify-end px-4 pt-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Close dialog"
          onClick={() => onOpenChange(false)}
        >
          <XIcon className="size-4" aria-hidden="true" />
        </Button>
      </div>

      <div className="flex flex-col items-center px-6 pb-6 text-center">
        <div className="relative flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          {isSupplier ? (
            <TruckIcon className="size-7" aria-hidden="true" />
          ) : (
            <UserSearchIcon className="size-7" aria-hidden="true" />
          )}
          <span className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full border-2 border-card bg-card text-destructive">
            <SearchXIcon className="size-3.5" aria-hidden="true" />
          </span>
        </div>

        <h1 id={titleId} className="mt-4 font-sans text-lg font-bold tracking-tight">
          {isSupplier ? "No supplier found" : "No customer found"}
        </h1>

        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {query
            ? `No matching ${isSupplier ? "supplier" : "customer"} was found in your records.`
            : `Could not identify the ${isSupplier ? "supplier" : "customer"} from the recording.`}
        </p>

        {(query || amount) && (
          <div className="mt-4 flex w-full flex-wrap items-center justify-center gap-2 rounded-xl border border-border bg-muted/40 p-3">
            {query && (
              <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-foreground">
                {query}
              </span>
            )}
            {amount && (
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 font-mono text-xs font-bold tabular-nums text-foreground">
                {transactionType &&
                  (isCreditSide ? (
                    <ArrowUpRightIcon className="size-3.5 text-destructive" aria-hidden="true" />
                  ) : (
                    <ArrowDownLeftIcon className="size-3.5 text-primary" aria-hidden="true" />
                  ))}
                <span>{formatINR(amount)}</span>
                {transactionType && (
                  <span className="font-sans font-normal text-muted-foreground">
                    • {getTransactionLabel(transactionType)}
                  </span>
                )}
              </span>
            )}
          </div>
        )}

        <div className="mt-5 flex w-full flex-col-reverse gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            autoFocus
            className="min-h-11 flex-1 rounded-xl"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button
            type="button"
            className="min-h-11 flex-1 gap-1.5 rounded-xl font-semibold"
            onClick={() => {
              onOpenChange(false);
              onCreateNew();
            }}
          >
            <UserPlusIcon className="size-4" aria-hidden="true" />
            <span>{isSupplier ? "Add supplier" : "Add customer"}</span>
          </Button>
        </div>
      </div>
    </dialog>
  );
}
