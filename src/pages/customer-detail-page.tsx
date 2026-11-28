import { useEffect, useId, useRef, useState } from "react";
import {
  AlertCircleIcon,
  ArchiveIcon,
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  Loader2Icon,
  PencilIcon,
  PhoneIcon,
  TagIcon,
} from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { CustomerAvatar } from "@/components/customer-avatar";
import { CustomerFormDialog } from "@/components/customer-form-dialog";
import { Button } from "@/components/ui/button";
import { useArchiveCustomer, useCustomer } from "@/hooks/use-customers";
import { formatINR } from "@/lib/format";

export function CustomerDetailPage() {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);

  const archiveDialogRef = useRef<HTMLDialogElement>(null);
  const archiveTitleId = useId();

  const { data: customer, isLoading, isError, refetch } = useCustomer(customerId);
  const archiveCustomer = useArchiveCustomer();

  useEffect(() => {
    const dialog = archiveDialogRef.current;
    if (!dialog) {
      return;
    }
    if (isArchiveOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isArchiveOpen && dialog.open) {
      dialog.close();
    }
  }, [isArchiveOpen]);

  function handleArchiveDialogClose() {
    const dialog = archiveDialogRef.current;
    if (dialog) {
      dialog.returnValue = "";
    }
    setIsArchiveOpen(false);
  }

  function handleConfirmArchive() {
    if (!customerId) {
      return;
    }
    archiveCustomer.mutate(customerId, {
      onSuccess: () => {
        setIsArchiveOpen(false);
        toast.success("Customer archived");
        void navigate("/");
      },
    });
  }

  if (isLoading) {
    return (
      <AppShell crumbs={[{ label: "Home", to: "/" }, { label: "Customer" }]}>
        <div className="flex min-h-48 items-center justify-center rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
            <span>Loading customer</span>
          </div>
        </div>
      </AppShell>
    );
  }

  if (isError || !customer) {
    return (
      <AppShell crumbs={[{ label: "Home", to: "/" }, { label: "Customer" }]}>
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border border-border bg-card p-8 text-center">
          <AlertCircleIcon className="size-8 text-destructive" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-base font-semibold">Customer not found</h2>
            <p className="text-sm text-muted-foreground">
              This customer profile could not be loaded.
            </p>
          </div>
          <Button onClick={() => refetch()} className="min-h-11 rounded-xl">
            Retry
          </Button>
        </div>
      </AppShell>
    );
  }

  const parsed = Number.parseFloat(customer.outstanding_balance);
  const balanceNum = Number.isFinite(parsed) ? parsed : 0;
  const isIncoming = balanceNum > 0;
  const isOutgoing = balanceNum < 0;

  return (
    <AppShell
      crumbs={[{ label: "Home", to: "/" }, { label: customer.name }]}
      actions={
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsEditOpen(true)}
            className="gap-1.5 rounded-lg"
          >
            <PencilIcon className="size-3.5" aria-hidden="true" />
            <span>Edit</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsArchiveOpen(true)}
            className="gap-1.5 rounded-lg text-destructive hover:text-destructive"
          >
            <ArchiveIcon className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Archive</span>
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <CustomerAvatar name={customer.name} photoFileId={customer.photo_file_id} size="lg" />
              <div className="min-w-0 space-y-1">
                <h1 className="truncate font-sans text-xl font-bold tracking-tight sm:text-2xl">
                  {customer.name}
                </h1>
                {customer.phone && (
                  <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                    <PhoneIcon className="size-3.5" aria-hidden="true" />
                    <span>{customer.phone}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="text-right">
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Current balance
              </p>
              <div className="mt-0.5 flex items-center justify-end gap-1.5">
                {isIncoming && (
                  <ArrowDownLeftIcon className="size-5 text-primary" aria-hidden="true" />
                )}
                {isOutgoing && (
                  <ArrowUpRightIcon className="size-5 text-destructive" aria-hidden="true" />
                )}
                <p
                  className={`font-mono text-2xl font-bold tabular-nums ${
                    isIncoming
                      ? "text-primary"
                      : isOutgoing
                        ? "text-destructive"
                        : "text-foreground"
                  }`}
                >
                  {formatINR(Math.abs(balanceNum))}
                </p>
              </div>
            </div>
          </div>

          {customer.notes && (
            <p className="mt-4 border-t border-border pt-3 text-sm text-muted-foreground">
              {customer.notes}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xs sm:p-6">
          <div className="flex items-center gap-2">
            <TagIcon className="size-4 text-primary" aria-hidden="true" />
            <h2 className="font-sans text-base font-semibold">Nicknames & landmarks</h2>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {customer.aliases.length === 0 ? (
              <span className="text-xs text-muted-foreground">No aliases added yet</span>
            ) : (
              customer.aliases.map((alias) => (
                <span
                  key={alias}
                  className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
                >
                  {alias}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      <CustomerFormDialog open={isEditOpen} onOpenChange={setIsEditOpen} customer={customer} />

      <dialog
        ref={archiveDialogRef}
        aria-labelledby={archiveTitleId}
        onClose={handleArchiveDialogClose}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-lg backdrop:bg-background/75 backdrop:backdrop-blur-xs"
      >
        <h1 id={archiveTitleId} className="font-sans text-lg font-bold tracking-tight">
          Archive {customer.name}?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          This hides the customer from active search while keeping their balance and history intact.
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            autoFocus
            className="min-h-11 rounded-xl"
            onClick={() => setIsArchiveOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={archiveCustomer.isPending}
            onClick={handleConfirmArchive}
            className="min-h-11 rounded-xl font-semibold"
          >
            {archiveCustomer.isPending ? (
              <>
                <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
                <span>Archiving</span>
              </>
            ) : (
              "Archive customer"
            )}
          </Button>
        </div>
      </dialog>
    </AppShell>
  );
}
