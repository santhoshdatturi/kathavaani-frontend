import { useId, useState } from "react";
import {
  AlertCircleIcon,
  ArrowDownLeftIcon,
  Loader2Icon,
  PlusIcon,
  SearchIcon,
  UsersIcon,
} from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { CustomerAvatar } from "@/components/customer-avatar";
import { CustomerDisambiguationDialog } from "@/components/customer-disambiguation-dialog";
import { CustomerFormDialog } from "@/components/customer-form-dialog";
import {
  FloatingVoiceButton,
  type HomeVoiceExtractionPayload,
} from "@/components/floating-voice-button";
import { TransactionFormDialog } from "@/components/transaction-form-dialog";
import { Button } from "@/components/ui/button";
import { useCustomers } from "@/hooks/use-customers";
import { formatINR } from "@/lib/format";
import type { Customer } from "@/lib/validations/customer";
import type { TransactionType } from "@/lib/validations/transaction";

export function CustomersView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [pendingVoice, setPendingVoice] = useState<HomeVoiceExtractionPayload | null>(null);
  const [isDisambigOpen, setIsDisambigOpen] = useState(false);
  const [txDialogState, setTxDialogState] = useState<{
    open: boolean;
    customer: Customer | null;
    defaultType: TransactionType;
    initialAmount?: string;
    initialAudioBlob?: Blob | null;
    initialAudioUrl?: string | null;
    initialAudioDurationSeconds?: number;
  }>({ open: false, customer: null, defaultType: "credit_given" });
  const searchInputId = useId();

  function openTransactionForCustomer(customer: Customer, payload: HomeVoiceExtractionPayload) {
    if (payload.type === null || payload.amount === null) {
      toast.info("Check transaction type and amount before saving");
    }
    setTxDialogState({
      open: true,
      customer,
      defaultType: payload.type ?? "credit_given",
      initialAmount: payload.amount ?? "",
      initialAudioBlob: payload.audioBlob,
      initialAudioUrl: payload.audioUrl,
      initialAudioDurationSeconds: payload.durationSeconds,
    });
  }

  function handleHomeVoiceExtracted(payload: HomeVoiceExtractionPayload) {
    const { resolution, customerQuery } = payload;
    if (resolution.status === "matched" && resolution.customer) {
      openTransactionForCustomer(resolution.customer, payload);
      return;
    }
    if (resolution.status === "ambiguous" && resolution.candidates.length > 0) {
      setPendingVoice(payload);
      setIsDisambigOpen(true);
      return;
    }
    if (customerQuery) {
      setSearchQuery(customerQuery);
    }
    toast.error("Customer not found. Select or add the customer first.");
  }

  const { data: customers = [], isLoading, isError, refetch } = useCustomers(searchQuery, true);

  const totalDues = customers.reduce((sum, customer) => {
    const balance = Number.parseFloat(customer.outstanding_balance);
    return Number.isFinite(balance) ? sum + balance : sum;
  }, 0);

  return (
    <AppShell
      crumbs={[{ label: "Home" }]}
      actions={
        <Button
          type="button"
          size="sm"
          onClick={() => setIsCreateOpen(true)}
          className="gap-1.5 rounded-lg"
        >
          <PlusIcon className="size-4" aria-hidden="true" />
          <span>New customer</span>
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Total customer dues
            </p>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-primary sm:text-2xl">
              {formatINR(totalDues)}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Customers
            </p>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-foreground sm:text-2xl">
              {customers.length}
            </p>
          </div>
        </div>

        <search>
          <form onSubmit={(e) => e.preventDefault()} className="relative">
            <label htmlFor={searchInputId} className="sr-only">
              Search customers by name, alias, or phone
            </label>
            <SearchIcon
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id={searchInputId}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Search name, alias, or phone"
              className="min-h-12 w-full rounded-xl border border-input bg-card pr-4 pl-10 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </form>
        </search>

        {isLoading ? (
          <div className="flex min-h-40 items-center justify-center rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
              <span>Loading customers</span>
            </div>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-8 text-center">
            <AlertCircleIcon className="size-8 text-destructive" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-base font-semibold">Could not load customers</h2>
              <p className="text-sm text-muted-foreground">
                Please check your connection and try again.
              </p>
            </div>
            <Button onClick={() => refetch()} className="min-h-11 rounded-xl">
              Retry
            </Button>
          </div>
        ) : customers.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UsersIcon className="size-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold">
                {searchQuery.trim() ? "No matching customers" : "No customers yet"}
              </h2>
              <p className="max-w-sm text-sm text-muted-foreground">
                {searchQuery.trim()
                  ? "Try another name, alias, or phone number."
                  : "Add your first customer to start tracking khata credit and payments."}
              </p>
            </div>
            {!searchQuery.trim() && (
              <Button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="mt-1 min-h-11 gap-1.5 rounded-xl font-semibold"
              >
                <PlusIcon className="size-4" aria-hidden="true" />
                <span>Add customer</span>
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {customers.map((customer) => {
              const parsed = Number.parseFloat(customer.outstanding_balance);
              const balanceNum = Number.isFinite(parsed) ? parsed : 0;
              const isIncoming = balanceNum > 0;
              const isOutgoing = balanceNum < 0;
              return (
                <Link
                  key={customer.id}
                  to={`/customers/${customer.id}`}
                  className="flex min-h-18 items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <CustomerAvatar name={customer.name} photoFileId={customer.photo_file_id} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-sans text-base font-semibold text-foreground">
                        {customer.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {customer.phone ?? customer.aliases[0] ?? "No phone or alias"}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {isIncoming && (
                      <ArrowDownLeftIcon className="size-4 text-primary" aria-hidden="true" />
                    )}
                    {isOutgoing && (
                      <span
                        className="font-mono text-base font-bold text-destructive"
                        aria-hidden="true"
                      >
                        -
                      </span>
                    )}
                    <p
                      className={`font-mono text-base font-bold tabular-nums ${
                        isIncoming || isOutgoing ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {formatINR(Math.abs(balanceNum))}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <CustomerFormDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />

      <CustomerDisambiguationDialog
        open={isDisambigOpen}
        onOpenChange={setIsDisambigOpen}
        candidates={pendingVoice?.resolution.candidates ?? []}
        query={pendingVoice?.customerQuery ?? null}
        onSelect={(customer) => {
          if (pendingVoice) {
            openTransactionForCustomer(customer, pendingVoice);
          }
        }}
      />

      {txDialogState.customer && (
        <TransactionFormDialog
          open={txDialogState.open}
          onOpenChange={(open) => setTxDialogState((prev) => ({ ...prev, open }))}
          customerId={txDialogState.customer.id}
          customerName={txDialogState.customer.name}
          customerPhotoFileId={txDialogState.customer.photo_file_id}
          defaultType={txDialogState.defaultType}
          initialAmount={txDialogState.initialAmount}
          initialAudioBlob={txDialogState.initialAudioBlob}
          initialAudioUrl={txDialogState.initialAudioUrl}
          initialAudioDurationSeconds={txDialogState.initialAudioDurationSeconds}
        />
      )}

      <FloatingVoiceButton
        disabled={isCreateOpen || isDisambigOpen || txDialogState.open}
        onHomeExtracted={handleHomeVoiceExtracted}
      />
    </AppShell>
  );
}
