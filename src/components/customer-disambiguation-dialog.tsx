import { useEffect, useId, useRef } from "react";
import { ArrowDownLeftIcon, ArrowUpRightIcon, XIcon } from "lucide-react";
import { CustomerAvatar } from "@/components/customer-avatar";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/format";
import type { Party } from "@/lib/validations/customer";

interface CustomerDisambiguationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  partyKind?: "customer" | "supplier";
  candidates: Party[];
  query: string | null;
  onSelect: (party: Party) => void;
}

export function CustomerDisambiguationDialog({
  open,
  onOpenChange,
  partyKind = "customer",
  candidates,
  query,
  onSelect,
}: CustomerDisambiguationDialogProps) {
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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleDialogClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-lg backdrop:bg-background/75 backdrop:backdrop-blur-xs"
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="min-w-0">
          <h1 id={titleId} className="font-sans text-lg font-bold tracking-tight">
            {isSupplier ? "Select supplier" : "Select customer"}
          </h1>
          <p className="truncate text-xs text-muted-foreground">
            {query
              ? `Multiple matches for ${query}`
              : isSupplier
                ? "Multiple matching suppliers"
                : "Multiple matching customers"}
          </p>
        </div>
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

      <div className="max-h-80 space-y-2 overflow-y-auto p-4">
        {candidates.map((candidate) => {
          const parsed = Number.parseFloat(candidate.outstanding_balance);
          const balanceNum = Number.isFinite(parsed) ? parsed : 0;
          const isPositive = balanceNum > 0;
          const isNegative = balanceNum < 0;
          const showGreenIncoming = isSupplier ? isNegative : isPositive;
          const showRedOutgoing = isSupplier ? isPositive : isNegative;

          return (
            <button
              key={candidate.id}
              type="button"
              onClick={() => {
                onSelect(candidate);
                onOpenChange(false);
              }}
              className="flex min-h-16 w-full items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5 text-left transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <CustomerAvatar name={candidate.name} photoFileId={candidate.photo_file_id} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-sans text-sm font-semibold text-foreground">
                    {candidate.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {candidate.phone ?? candidate.aliases[0] ?? "No phone or alias"}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {showGreenIncoming && (
                  <ArrowDownLeftIcon className="size-4 text-primary" aria-hidden="true" />
                )}
                {showRedOutgoing && (
                  <ArrowUpRightIcon className="size-4 text-destructive" aria-hidden="true" />
                )}
                <span
                  className={`font-mono text-sm font-bold tabular-nums ${
                    showGreenIncoming
                      ? "text-primary"
                      : showRedOutgoing
                        ? "text-destructive"
                        : "text-muted-foreground"
                  }`}
                >
                  {formatINR(Math.abs(balanceNum))}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </dialog>
  );
}
