import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/use-api";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

interface CustomerAvatarProps {
  name: string;
  photoFileId: string | null;
  size?: "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  md: "size-11 text-sm",
  lg: "size-16 text-lg",
} as const;

export function CustomerAvatar({ name, photoFileId, size = "md", className }: CustomerAvatarProps) {
  const api = useApi();

  const { data: downloadData } = useQuery({
    queryKey: ["files", "download-url", photoFileId],
    queryFn: () => api.getDownloadUrl(photoFileId ?? ""),
    enabled: Boolean(photoFileId),
    staleTime: 4 * 60_000,
    retry: false,
  });

  if (downloadData?.downloadUrl) {
    return (
      <img
        src={downloadData.downloadUrl}
        alt={name}
        className={cn(
          "block aspect-square shrink-0 rounded-full border border-border object-cover",
          SIZE_CLASSES[size],
          className,
        )}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex aspect-square shrink-0 items-center justify-center rounded-full bg-primary/12 font-sans font-semibold text-primary",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {getInitials(name)}
    </div>
  );
}
