import { useId, useState } from "react";
import {
  AlertCircleIcon,
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  Loader2Icon,
  SearchIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import { AppShell } from "@/components/app-shell";
import { CustomerAvatar } from "@/components/customer-avatar";
import {
  CustomerDisambiguationDialog,
  type CandidateOption,
} from "@/components/customer-disambiguation-dialog";
import { CustomerFormDialog, NewPartyIcon } from "@/components/customer-form-dialog";
import { FloatingVoiceButton, type VoiceResultPayload } from "@/components/floating-voice-button";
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
  const navigate = useNavigate();
  const [activeKind, setActiveKind] = useState<"customer" | "supplier">(partyKind);
  const [searchQuery, setSearchQuery] = useState("");
  const [createDialogState, setCreateDialogState] = useState<{
    open: boolean;
    partyKind: "customer" | "supplier";
    initialName: string;
    initialPhone: string;
    initialAliasesText: string;
  }>({
    open: false,
    partyKind,
    initialName: "",
    initialPhone: "",
    initialAliasesText: "",
  });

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
  const [pendingSearch, setPendingSearch] = useState<{
    query: string | null;
    items: CandidateOption[];
  } | null>(null);
  const [isDisambigOpen, setIsDisambigOpen] = useState(false);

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
  }) {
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

  function openCreateDialog(
    targetKind: "customer" | "supplier",
    prefill?: { name?: string | null; phone?: string | null; aliases_text?: string | null },
  ) {
    setCreateDialogState({
      open: true,
      partyKind: targetKind,
      initialName: prefill?.name ?? "",
      initialPhone: prefill?.phone ?? "",
      initialAliasesText: prefill?.aliases_text ?? "",
    });
  }

  function handleVoiceExtracted(payload: VoiceResultPayload) {
    if (
      payload.action === "search_customer" ||
      payload.action === "search_supplier" ||
      payload.action === "search_party"
    ) {
      const items: CandidateOption[] = [];
      if (payload.customerResolution?.customer) {
        items.push({ partyKind: "customer", party: payload.customerResolution.customer });
      } else if (payload.customerResolution?.candidates.length) {
        for (const c of payload.customerResolution.candidates) {
          items.push({ partyKind: "customer", party: c });
        }
      }
      if (payload.supplierResolution?.supplier) {
        items.push({ partyKind: "supplier", party: payload.supplierResolution.supplier });
      } else if (payload.supplierResolution?.candidates.length) {
        for (const s of payload.supplierResolution.candidates) {
          items.push({ partyKind: "supplier", party: s });
        }
      }

      const [only] = items;
      if (items.length === 1 && only) {
        void navigate(
          `/${only.partyKind === "supplier" ? "suppliers" : "customers"}/${only.party.id}`,
        );
        return;
      }
      if (items.length > 1) {
        setPendingVoice(null);
        setPendingSearch({ query: payload.partyQuery, items });
        setIsDisambigOpen(true);
      }
      return;
    }

    if (
      payload.action === "create_customer" ||
      payload.action === "create_supplier" ||
      payload.action === "create_party"
    ) {
      const targetKind: "customer" | "supplier" =
        payload.action === "create_supplier"
          ? "supplier"
          : payload.action === "create_customer"
            ? "customer"
            : effectiveKind;
      openCreateDialog(targetKind, payload.partyDetails ?? undefined);
      return;
    }

    if (payload.action === "supplier_transaction") {
      const res = payload.supplierResolution;
      const defaultType: LedgerTransactionType = payload.supplierType ?? "credit_received";

      if (res?.status === "matched" && res.supplier) {
        openTransactionDialog({
          targetKind: "supplier",
          party: res.supplier,
          defaultType,
          amount: payload.supplierAmount,
          audioBlob: payload.audioBlob,
          audioUrl: payload.audioUrl,
          durationSeconds: payload.durationSeconds,
        });
        return;
      }
      if (res?.status === "ambiguous" && res.candidates.length > 0) {
        setPendingSearch(null);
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
      }
      return;
    }

    if (payload.action !== "customer_transaction") {
      return;
    }

    const res = payload.customerResolution;
    const defaultType: LedgerTransactionType = payload.customerType ?? "credit_given";

    if (res?.status === "matched" && res.customer) {
      openTransactionDialog({
        targetKind: "customer",
        party: res.customer,
        defaultType,
        amount: payload.customerAmount,
        audioBlob: payload.audioBlob,
        audioUrl: payload.audioUrl,
        durationSeconds: payload.durationSeconds,
      });
      return;
    }
    if (res?.status === "ambiguous" && res.candidates.length > 0) {
      setPendingSearch(null);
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
    }
  }

  const detailPrefix = isSupplier ? "/suppliers" : "/customers";

  return (
    <AppShell
      crumbs={[{ label: showTabs ? "Home" : isSupplier ? "Suppliers" : "Home" }]}
      actions={
        <Button
          type="button"
          size="sm"
          onClick={() => openCreateDialog(effectiveKind)}
          className="gap-1.5 rounded-lg"
        >
          <NewPartyIcon partyKind={effectiveKind} />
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
                onClick={() => openCreateDialog(effectiveKind)}
                className="mt-1 min-h-11 gap-1.5 rounded-xl font-semibold"
              >
                <NewPartyIcon partyKind={effectiveKind} />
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
        open={createDialogState.open}
        onOpenChange={(open) => setCreateDialogState((prev) => ({ ...prev, open }))}
        partyKind={createDialogState.partyKind}
        initialName={createDialogState.initialName}
        initialPhone={createDialogState.initialPhone}
        initialAliasesText={createDialogState.initialAliasesText}
      />

      <CustomerDisambiguationDialog
        open={isDisambigOpen}
        onOpenChange={(open) => {
          setIsDisambigOpen(open);
          if (!open) {
            setPendingSearch(null);
          }
        }}
        partyKind={pendingVoice?.partyKind ?? "customer"}
        candidates={pendingVoice?.candidates ?? []}
        typedCandidates={pendingSearch?.items}
        mode={pendingSearch ? "search" : "transaction"}
        query={pendingSearch ? pendingSearch.query : (pendingVoice?.query ?? null)}
        onSelect={(party, selectedKind) => {
          if (pendingSearch) {
            void navigate(
              `/${selectedKind === "supplier" ? "suppliers" : "customers"}/${party.id}`,
            );
            return;
          }
          if (pendingVoice) {
            openTransactionDialog({
              targetKind: pendingVoice.partyKind,
              party,
              defaultType: pendingVoice.defaultType,
              amount: pendingVoice.amount,
              audioBlob: pendingVoice.audioBlob,
              audioUrl: pendingVoice.audioUrl,
              durationSeconds: pendingVoice.durationSeconds,
            });
          }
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
        disabled={createDialogState.open || isDisambigOpen || txDialogState.open}
        onVoiceExtracted={handleVoiceExtracted}
      />
    </AppShell>
  );
}
