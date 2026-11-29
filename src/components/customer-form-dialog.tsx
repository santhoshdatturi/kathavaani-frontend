import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CameraIcon, Loader2Icon, XIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { useCreateCustomer, useUpdateCustomer } from "@/hooks/use-customers";
import { useCreateSupplier, useUpdateSupplier } from "@/hooks/use-suppliers";
import { ApiError, uploadFileToPresignedUrl } from "@/lib/api";
import { AppErrorCode, ERROR_MESSAGES } from "@/lib/errors";
import {
  customerFormSchema,
  type CustomerFormValues,
  type Party,
} from "@/lib/validations/customer";

interface CustomerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  partyKind?: "customer" | "supplier";
  customer?: Party;
  initialName?: string;
  onSaved?: (party: Party) => void;
}

function parseAliasesInput(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function CustomerFormDialog({
  open,
  onOpenChange,
  partyKind = "customer",
  customer,
  initialName = "",
  onSaved,
}: CustomerFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const nameId = useId();
  const nameErrorId = useId();
  const phoneId = useId();
  const phoneErrorId = useId();
  const aliasesId = useId();
  const aliasesHelpId = useId();
  const notesId = useId();
  const photoInputId = useId();

  const api = useApi();
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer(customer?.id ?? "");
  const createSupplier = useCreateSupplier();
  const updateSupplier = useUpdateSupplier(customer?.id ?? "");

  const [photoFileId, setPhotoFileId] = useState<string | null>(customer?.photo_file_id ?? null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoStatus, setPhotoStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const isSupplier = partyKind === "supplier";
  const entityLabel = isSupplier ? "supplier" : "customer";
  const isEditing = Boolean(customer);
  const isSubmitting =
    createCustomer.isPending ||
    updateCustomer.isPending ||
    createSupplier.isPending ||
    updateSupplier.isPending;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    mode: "onTouched",
    defaultValues: {
      name: customer?.name ?? initialName,
      phone: customer?.phone ?? "",
      aliasesText: customer?.aliases.join(", ") ?? "",
      notes: customer?.notes ?? "",
    },
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      reset({
        name: customer?.name ?? initialName,
        phone: customer?.phone ?? "",
        aliasesText: customer?.aliases.join(", ") ?? "",
        notes: customer?.notes ?? "",
      });
      setPhotoFileId(customer?.photo_file_id ?? null);
      setPhotoPreviewUrl(null);
      setPhotoStatus(null);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [customer, initialName, open, reset]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  function handleDialogClose() {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = "";
    }
    onOpenChange(false);
  }

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setIsUploadingPhoto(true);
    setPhotoStatus(null);
    try {
      const upload = await api.createUploadUrl({
        filename: file.name,
        mimeType: file.type || "image/jpeg",
        scope: "uploads",
      });
      await uploadFileToPresignedUrl(upload.uploadUrl, file, undefined, file.type || "image/jpeg");
      setPhotoFileId(upload.fileId);
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
      setPhotoPreviewUrl(URL.createObjectURL(file));
      setPhotoStatus({ type: "success", text: "Photo attached" });
    } catch (error: unknown) {
      const message =
        error instanceof ApiError ? error.message : ERROR_MESSAGES[AppErrorCode.UPLOAD_FAILED];
      setPhotoStatus({ type: "error", text: message });
    } finally {
      setIsUploadingPhoto(false);
    }
  }

  function onSubmit(values: CustomerFormValues) {
    const payload = {
      name: values.name,
      phone: values.phone || null,
      aliases: parseAliasesInput(values.aliasesText),
      notes: values.notes || null,
      photo_file_id: photoFileId,
    };

    if (isEditing && customer) {
      const mutation = isSupplier ? updateSupplier : updateCustomer;
      mutation.mutate(payload, {
        onSuccess: (updated) => {
          toast.success(isSupplier ? "Supplier updated" : "Customer updated");
          onSaved?.(updated);
          onOpenChange(false);
        },
      });
      return;
    }

    const mutation = isSupplier ? createSupplier : createCustomer;
    mutation.mutate(payload, {
      onSuccess: (created) => {
        toast.success(isSupplier ? "Supplier added" : "Customer added");
        onSaved?.(created);
        onOpenChange(false);
      },
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleDialogClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-lg backdrop:bg-background/75 backdrop:backdrop-blur-xs"
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h1 id={titleId} className="font-sans text-lg font-bold tracking-tight">
          {isEditing ? `Edit ${entityLabel}` : `New ${entityLabel}`}
        </h1>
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

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 p-5">
        <div className="space-y-1.5">
          <label htmlFor={nameId} className="block text-sm font-medium text-foreground">
            {isSupplier ? "Supplier name" : "Customer name"} <span aria-hidden="true">*</span>
          </label>
          <input
            id={nameId}
            type="text"
            autoFocus
            autoComplete="name"
            enterKeyHint="next"
            aria-invalid={errors.name ? "true" : "false"}
            aria-describedby={errors.name ? nameErrorId : undefined}
            {...register("name")}
            placeholder={isSupplier ? "Sri Rice Mill" : "Ramesh Kumar"}
            className="min-h-12 w-full rounded-xl border border-input bg-background px-3.5 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-[invalid=true]:border-destructive"
          />
          {errors.name && (
            <p id={nameErrorId} className="text-xs text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor={phoneId} className="block text-sm font-medium text-foreground">
            Phone number
          </label>
          <input
            id={phoneId}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            enterKeyHint="next"
            aria-invalid={errors.phone ? "true" : "false"}
            aria-describedby={errors.phone ? phoneErrorId : undefined}
            {...register("phone")}
            placeholder="9876543210"
            className="min-h-12 w-full rounded-xl border border-input bg-background px-3.5 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-[invalid=true]:border-destructive"
          />
          {errors.phone && (
            <p id={phoneErrorId} className="text-xs text-destructive">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor={aliasesId} className="block text-sm font-medium text-foreground">
            Nicknames or landmarks
          </label>
          <p id={aliasesHelpId} className="text-xs text-muted-foreground">
            Separate multiple names with commas, such as Temple Ramesh, Ramesh anna
          </p>
          <input
            id={aliasesId}
            type="text"
            enterKeyHint="next"
            aria-describedby={aliasesHelpId}
            {...register("aliasesText")}
            placeholder={
              isSupplier ? "Rice supplier, Main road mill" : "Temple Ramesh, Ramesh anna"
            }
            className="min-h-12 w-full rounded-xl border border-input bg-background px-3.5 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor={notesId} className="block text-sm font-medium text-foreground">
            Notes
          </label>
          <textarea
            id={notesId}
            rows={2}
            {...register("notes")}
            placeholder="Regular milk and groceries"
            className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor={photoInputId} className="block text-sm font-medium text-foreground">
            {isSupplier ? "Supplier photo" : "Customer photo"}
          </label>
          <div className="flex items-center gap-3">
            {photoPreviewUrl && (
              <img
                src={photoPreviewUrl}
                alt="Customer preview"
                className="size-12 aspect-square rounded-full border border-border object-cover"
              />
            )}
            <label
              htmlFor={photoInputId}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              {isUploadingPhoto ? (
                <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <CameraIcon className="size-4 text-primary" aria-hidden="true" />
              )}
              <span>{photoFileId ? "Change photo" : "Add photo"}</span>
            </label>
            <input
              id={photoInputId}
              type="file"
              accept="image/*"
              disabled={isUploadingPhoto}
              onChange={handlePhotoChange}
              className="sr-only"
            />
          </div>
          {photoStatus && (
            <p
              className={
                photoStatus.type === "error" ? "text-xs text-destructive" : "text-xs text-primary"
              }
            >
              {photoStatus.text}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 rounded-xl"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || isUploadingPhoto}
            className="min-h-11 rounded-xl font-semibold"
          >
            {isSubmitting ? (
              <>
                <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
                <span>Saving</span>
              </>
            ) : isEditing ? (
              "Save changes"
            ) : isSupplier ? (
              "Add supplier"
            ) : (
              "Add customer"
            )}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
