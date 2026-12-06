"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { AppButton } from "@/design-system/app/AppButton";
import { AppCard } from "@/design-system/app/AppCard";
import { AppText } from "@/design-system/app/AppText";
import { describeError } from "@/lib/errors/describeError";

interface ErrorStateProps {
  title: string;
  message: string;
  /** Show a "Try again" button. */
  retryable?: boolean;
  /** Custom retry handler (e.g. `reset` from error.tsx). Defaults to refreshing server data. */
  onRetry?: () => void;
  /** Optional link back to a safe page. */
  backHref?: string;
  backLabel?: string;
  /** Server error digest, shown so users can quote it when reporting the issue. */
  reference?: string;
}

/**
 * Friendly, consistent error card for pages and error boundaries.
 */
export function ErrorState({
  title,
  message,
  retryable = true,
  onRetry,
  backHref,
  backLabel = "Back to dashboard",
  reference,
}: ErrorStateProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleRetry = () => {
    // Re-fetch server data first, then reset the error boundary (if any),
    // so a recovered server render replaces the error state.
    startTransition(() => {
      router.refresh();
      onRetry?.();
    });
  };

  return (
    <div className="empty-content py-8" role="alert">
      <AppCard className="text-center space-y-4 max-w-md">
        <AppText variant="h4">{title}</AppText>
        <AppText className="text-app-fg-muted">{message}</AppText>
        {(retryable || backHref) && (
          <div className="flex gap-3 justify-center">
            {retryable && (
              <AppButton
                variant="solid"
                color="primary"
                onClick={handleRetry}
                disabled={isPending}
              >
                {isPending ? "Retrying…" : "Try again"}
              </AppButton>
            )}
            {backHref && (
              <AppButton
                render={<Link href={backHref} />}
                variant="outline"
                color="secondary"
              >
                {backLabel}
              </AppButton>
            )}
          </div>
        )}
        {reference && (
          <AppText className="text-xs text-app-fg-muted">
            Reference: <code>{reference}</code>
          </AppText>
        )}
      </AppCard>
    </div>
  );
}

interface RouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  backHref?: string;
  backLabel?: string;
}

/**
 * Shared body for `error.tsx` boundaries. In production Next.js replaces server
 * error messages with a generic one, so classification falls back to friendly
 * generic copy plus the digest as a reference for the server logs.
 */
export function RouteError({
  error,
  reset,
  backHref,
  backLabel,
}: RouteErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const { title, message, retryable } = describeError(error);

  return (
    <ErrorState
      title={title}
      message={message}
      retryable={retryable}
      onRetry={reset}
      backHref={backHref}
      backLabel={backLabel}
      reference={error.digest}
    />
  );
}
