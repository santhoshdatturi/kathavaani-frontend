import { useId, useState } from "react";
import {
  AlertCircleIcon,
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  Loader2Icon,
  PlusIcon,
  SearchIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { CustomerAvatar } from "@/components/customer-avatar";
import { CustomerDisambiguationDialog } from "@/components/customer-disambiguation-dialog";
import { CustomerFormDialog } from "@/components/customer-form-dialog";
import { FloatingVoiceButton, type VoiceResultPayload } from "@/components/floating-voice-button";
import { PartyNotFoundDialog } from "@/components/party-not-found-dialog";
import { TransactionFormDialog } from "@/components/transaction-form-dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCustomers } from "@/hooks/use-customers";
import { useSuppliers } from "@/hooks/use-suppliers";
import { formatINR } from "@/lib/format";
import type { Party } from "@/lib/validations/customer";
import type { LedgerTransactionType } from "@/lib/validations/transaction";

interface PartyListViewProps {
  partyKind: "customer" | "supplier";
  showTabs?: boolean;
}

export function PartyListView({ partyKind, showTabs = false }: PartyListViewProps) {
  const [activeKind, setActiveKind] = useState<"customer" | "supplier">(partyKind);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createPreset, setCreatePreset] = useState<{
    partyKind: "customer" | "supplier";
    initialName: string;
    pendingTx: {
      defaultType: LedgerTransactionType;
      amount: string | null;
      audioBlob: Blob;
      audioUrl: string;
      durationSeconds: number;
    } | null;
  } | null>(null);

  const [pendingVoice, setPendingVoice] = useState<{
    partyKind: "customer" | "supplier";
    candidates: Party[];
    query: string | null;
    defaultType: LedgerTransactionType;
    amount: string | null;
    audioBlob: Blob;
    audioUrl: string;
    durationSeconds: number;
  } | null>(null);
  const [isDisambigOpen, setIsDisambigOpen] = useState(false);

  const [notFoundState, setNotFoundState] = useState<{
    open: boolean;
    partyKind: "customer" | "supplier";
    query: string | null;
    defaultType: LedgerTransactionType | null;
    amount: string | null;
    audioBlob: Blob | null;
    audioUrl: string | null;
    durationSeconds: number;
  }>({
    open: false,
    partyKind,
    query: null,
    defaultType: null,
    amount: null,
    audioBlob: null,
    audioUrl: null,
    durationSeconds: 0,
  });

  const [txDialogState, setTxDialogState] = useState<{
    open: boolean;
    partyKind: "customer" | "supplier";
    party: Party | null;
    defaultType: LedgerTransactionType;
    initialAmount?: string;
    initialAudioBlob?: Blob | null;
    initialAudioUrl?: string | null;
    initialAudioDurationSeconds?: number;
  }>({ open: false, partyKind, party: null, defaultType: "credit_given" });

  const searchInputId = useId();
  const effectiveKind = showTabs ? activeKind : partyKind;
  const isSupplier = effectiveKind === "supplier";

  const customersQuery = useCustomers(
    effectiveKind === "customer" ? searchQuery : "",
    showTabs || !isSupplier,
  );
  const suppliersQuery = useSuppliers(
    effectiveKind === "supplier" ? searchQuery : "",
    showTabs || isSupplier,
  );

  const activeQuery = isSupplier ? suppliersQuery : customersQuery;
  const parties = activeQuery.data ?? [];

  const totalCustomerDues = (customersQuery.data ?? []).reduce((sum, party) => {
    const balance = Number.parseFloat(party.outstanding_balance);
    return Number.isFinite(balance) ? sum + balance : sum;
  }, 0);

  const totalSupplierPayables = (suppliersQuery.data ?? []).reduce((sum, party) => {
    const balance = Number.parseFloat(party.outstanding_balance);
    return Number.isFinite(balance) ? sum + balance : sum;
  }, 0);

  function openTransactionDialog(params: {
    targetKind: "customer" | "supplier";
    party: Party;
    defaultType: LedgerTransactionType;
    amount: string | null;
    audioBlob: Blob;
    audioUrl: string;
    durationSeconds: number;
    hasMissingFields: boolean;
  }) {
    if (params.hasMissingFields) {
      toast.info("Check transaction type and amount before saving");
    }
    setTxDialogState({
      open: true,
      partyKind: params.targetKind,
      party: params.party,
      defaultType: params.defaultType,
      initialAmount: params.amount ?? "",
      initialAudioBlob: params.audioBlob,
      initialAudioUrl: params.audioUrl,
      initialAudioDurationSeconds: params.durationSeconds,
    });
  }

  function handleVoiceExtracted(payload: VoiceResultPayload) {
    if (payload.action === "supplier_transaction") {
      const res = payload.supplierResolution;
      const defaultType: LedgerTransactionType = payload.supplierType ?? "credit_received";
      const hasMissing = payload.supplierType === null || payload.supplierAmount === null;

      if (res?.status === "matched" && res.supplier) {
        openTransactionDialog({
          targetKind: "supplier",
          party: res.supplier,
          defaultType,
          amount: payload.supplierAmount,
          audioBlob: payload.audioBlob,
          audioUrl: payload.audioUrl,
          durationSeconds: payload.durationSeconds,
          hasMissingFields: hasMissing,
        });
        return;
      }
      if (res?.status === "ambiguous" && res.candidates.length > 0) {
        setPendingVoice({
          partyKind: "supplier",
          candidates: res.candidates,
          query: payload.partyQuery,
          defaultType,
          amount: payload.supplierAmount,
          audioBlob: payload.audioBlob,
          audioUrl: payload.audioUrl,
          durationSeconds: payload.durationSeconds,
        });
        setIsDisambigOpen(true);
        return;
      }

      toast.error("No supplier found");
      setNotFoundState({
        open: true,
        partyKind: "supplier",
        query: payload.partyQuery,
        defaultType: payload.supplierType,
        amount: payload.supplierAmount,
        audioBlob: payload.audioBlob,
        audioUrl: payload.audioUrl,
        durationSeconds: payload.durationSeconds,
      });
      return;
    }

    const res = payload.customerResolution;
    const defaultType: LedgerTransactionType = payload.customerType ?? "credit_given";
    const hasMissing = payload.customerType === null || payload.customerAmount === null;

    if (res?.status === "matched" && res.customer) {
      openTransactionDialog({
        targetKind: "customer",
        party: res.customer,
        defaultType,
        amount: payload.customerAmount,
        audioBlob: payload.audioBlob,
        audioUrl: payload.audioUrl,
        durationSeconds: payload.durationSeconds,
        hasMissingFields: hasMissing,
      });
      return;
    }
    if (res?.status === "ambiguous" && res.candidates.length > 0) {
      setPendingVoice({
        partyKind: "customer",
        candidates: res.candidates,
        query: payload.partyQuery,
        defaultType,
        amount: payload.customerAmount,
        audioBlob: payload.audioBlob,
        audioUrl: payload.audioUrl,
        durationSeconds: payload.durationSeconds,
      });
      setIsDisambigOpen(true);
      return;
    }

    toast.error("No customer found");
    setNotFoundState({
      open: true,
      partyKind: "customer",
      query: payload.partyQuery,
      defaultType: payload.customerType,
      amount: payload.customerAmount,
      audioBlob: payload.audioBlob,
      audioUrl: payload.audioUrl,
      durationSeconds: payload.durationSeconds,
    });
  }

  const detailPrefix = isSupplier ? "/suppliers" : "/customers";

  return (
    <AppShell
      crumbs={[{ label: showTabs ? "Home" : isSupplier ? "Suppliers" : "Home" }]}
      actions={
        <Button
          type="button"
          size="sm"
          onClick={() => {
            setCreatePreset(null);
            setIsCreateOpen(true);
          }}
          className="gap-1.5 rounded-lg"
        >
          <PlusIcon className="size-4" aria-hidden="true" />
          <span>{isSupplier ? "New supplier" : "New customer"}</span>
        </Button>
      }
    >
      <div className="space-y-4">
        {showTabs && (
          <Tabs
            value={activeKind}
            onValueChange={(value) => {
              if (value === "customer" || value === "supplier") {
                setActiveKind(value);
                setSearchQuery("");
              }
            }}
          >
            <TabsList
              aria-label="Ledger sections"
              className="grid h-auto! w-full grid-cols-2 gap-1.5 rounded-2xl border border-border bg-muted/50 p-1.5"
            >
              <TabsTrigger
                value="customer"
                className="min-h-11 justify-between rounded-xl px-3.5 py-2 text-left data-active:bg-card data-active:shadow-xs"
              >
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <UsersIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>Customers</span>
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-primary">
                  {formatINR(totalCustomerDues)}
                </span>
              </TabsTrigger>

              <TabsTrigger
                value="supplier"
                className="min-h-11 justify-between rounded-xl px-3.5 py-2 text-left data-active:bg-card data-active:shadow-xs"
              >
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <TruckIcon className="size-4 shrink-0 text-destructive" aria-hidden="true" />
                  <span>Suppliers</span>
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-destructive">
                  {formatINR(totalSupplierPayables)}
                </span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}

        <search>
          <form onSubmit={(e) => e.preventDefault()} className="relative">
            <label htmlFor={searchInputId} className="sr-only">
              {isSupplier
                ? "Search suppliers by name, alias, or phone"
                : "Search customers by name, alias, or phone"}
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

        {activeQuery.isLoading ? (
          <div className="flex min-h-40 items-center justify-center rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
              <span>{isSupplier ? "Loading suppliers" : "Loading customers"}</span>
            </div>
          </div>
        ) : activeQuery.isError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-8 text-center">
            <AlertCircleIcon className="size-8 text-destructive" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-base font-semibold">
                {isSupplier ? "Could not load suppliers" : "Could not load customers"}
              </h2>
              <p className="text-sm text-muted-foreground">
                Please check your connection and try again.
              </p>
            </div>
            <Button onClick={() => activeQuery.refetch()} className="min-h-11 rounded-xl">
              Retry
            </Button>
          </div>
        ) : parties.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              {isSupplier ? (
                <TruckIcon className="size-6" aria-hidden="true" />
              ) : (
                <UsersIcon className="size-6" aria-hidden="true" />
              )}
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold">
                {searchQuery.trim()
                  ? isSupplier
                    ? "No matching suppliers"
                    : "No matching customers"
                  : isSupplier
                    ? "No suppliers yet"
                    : "No customers yet"}
              </h2>
              <p className="max-w-sm text-sm text-muted-foreground">
                {searchQuery.trim()
                  ? "Try another name, alias, or phone number."
                  : isSupplier
                    ? "Add your first supplier to track stock credit and payments separately."
                    : "Add your first customer to start tracking khata credit and payments."}
              </p>
            </div>
            {!searchQuery.trim() && (
              <Button
                type="button"
                onClick={() => {
                  setCreatePreset(null);
                  setIsCreateOpen(true);
                }}
                className="mt-1 min-h-11 gap-1.5 rounded-xl font-semibold"
              >
                <PlusIcon className="size-4" aria-hidden="true" />
                <span>{isSupplier ? "Add supplier" : "Add customer"}</span>
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {parties.map((party) => {
              const parsed = Number.parseFloat(party.outstanding_balance);
              const balanceNum = Number.isFinite(parsed) ? parsed : 0;
              const isPositive = balanceNum > 0;
              const isNegative = balanceNum < 0;

              return (
                <Link
                  key={party.id}
                  to={`${detailPrefix}/${party.id}`}
                  className="flex min-h-18 items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <CustomerAvatar name={party.name} photoFileId={party.photo_file_id} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-sans text-base font-semibold text-foreground">
                        {party.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {party.phone ?? party.aliases[0] ?? "No phone or alias"}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {!isSupplier && isPositive && (
                      <ArrowDownLeftIcon className="size-4 text-primary" aria-hidden="true" />
                    )}
                    {isSupplier && isPositive && (
                      <ArrowUpRightIcon className="size-4 text-destructive" aria-hidden="true" />
                    )}
                    {isNegative && (
                      <span
                        className={`font-mono text-base font-bold ${
                          isSupplier ? "text-primary" : "text-destructive"
                        }`}
                        aria-hidden="true"
                      >
                        -
                      </span>
                    )}
                    <p
                      className={`font-mono text-base font-bold tabular-nums ${
                        isPositive || isNegative ? "text-foreground" : "text-muted-foreground"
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

      <CustomerFormDialog
        open={isCreateOpen}
        onOpenChange={(open) => {
          setIsCreateOpen(open);
          if (!open) {
            setCreatePreset(null);
          }
        }}
        partyKind={createPreset?.partyKind ?? effectiveKind}
        initialName={createPreset?.initialName ?? ""}
        onSaved={(createdParty) => {
          const preset = createPreset;
          if (!preset?.pendingTx) {
            return;
          }
          if (showTabs) {
            setActiveKind(preset.partyKind);
          }
          openTransactionDialog({
            targetKind: preset.partyKind,
            party: createdParty,
            defaultType: preset.pendingTx.defaultType,
            amount: preset.pendingTx.amount,
            audioBlob: preset.pendingTx.audioBlob,
            audioUrl: preset.pendingTx.audioUrl,
            durationSeconds: preset.pendingTx.durationSeconds,
            hasMissingFields: preset.pendingTx.amount === null,
          });
        }}
      />

      <CustomerDisambiguationDialog
        open={isDisambigOpen}
        onOpenChange={setIsDisambigOpen}
        partyKind={pendingVoice?.partyKind ?? "customer"}
        candidates={pendingVoice?.candidates ?? []}
        query={pendingVoice?.query ?? null}
        onSelect={(party) => {
          if (pendingVoice) {
            openTransactionDialog({
              targetKind: pendingVoice.partyKind,
              party,
              defaultType: pendingVoice.defaultType,
              amount: pendingVoice.amount,
              audioBlob: pendingVoice.audioBlob,
              audioUrl: pendingVoice.audioUrl,
              durationSeconds: pendingVoice.durationSeconds,
              hasMissingFields: pendingVoice.amount === null,
            });
          }
        }}
      />

      <PartyNotFoundDialog
        open={notFoundState.open}
        onOpenChange={(open) => setNotFoundState((prev) => ({ ...prev, open }))}
        partyKind={notFoundState.partyKind}
        query={notFoundState.query}
        amount={notFoundState.amount}
        transactionType={notFoundState.defaultType}
        onCreateNew={() => {
          const targetKind = notFoundState.partyKind;
          const fallbackType: LedgerTransactionType =
            notFoundState.defaultType ??
            (targetKind === "supplier" ? "credit_received" : "credit_given");
          setCreatePreset({
            partyKind: targetKind,
            initialName: notFoundState.query ?? "",
            pendingTx:
              notFoundState.audioBlob && notFoundState.audioUrl
                ? {
                    defaultType: fallbackType,
                    amount: notFoundState.amount,
                    audioBlob: notFoundState.audioBlob,
                    audioUrl: notFoundState.audioUrl,
                    durationSeconds: notFoundState.durationSeconds,
                  }
                : null,
          });
          setIsCreateOpen(true);
        }}
      />

      {txDialogState.party && (
        <TransactionFormDialog
          open={txDialogState.open}
          onOpenChange={(open) => setTxDialogState((prev) => ({ ...prev, open }))}
          partyKind={txDialogState.partyKind}
          customerId={txDialogState.party.id}
          customerName={txDialogState.party.name}
          customerPhotoFileId={txDialogState.party.photo_file_id}
          defaultType={txDialogState.defaultType}
          initialAmount={txDialogState.initialAmount}
          initialAudioBlob={txDialogState.initialAudioBlob}
          initialAudioUrl={txDialogState.initialAudioUrl}
          initialAudioDurationSeconds={txDialogState.initialAudioDurationSeconds}
        />
      )}

      <FloatingVoiceButton
        disabled={isCreateOpen || isDisambigOpen || notFoundState.open || txDialogState.open}
        onVoiceExtracted={handleVoiceExtracted}
      />
    </AppShell>
  );
}
