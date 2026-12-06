"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FormThemeContainer } from "@/design-system/containers/FormThemeContainer";
import { DEFAULT_FORM_THEME } from "@/lib/constants/themes";
import { FormButton } from "@/design-system/form/FormButton";
import { FormText } from "@/design-system/form/FormText";
import { describeError } from "@/lib/errors/describeError";

/**
 * Error boundary for public forms. Respondents are anonymous, so this uses the
 * form design system (matching `not-found.tsx`) and offers no dashboard link.
 */
export default function PublicFormError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  const { title, message, retryable } = describeError(error);

  const handleRetry = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  return (
    <FormThemeContainer theme={DEFAULT_FORM_THEME}>
      <div
        className="form-content flex flex-col gap-6 items-center justify-center h-[30vh]"
        role="alert"
      >
        <div className="space-y-2 text-center">
          <FormText variant="h2">{title}</FormText>
          <FormText variant="p" className="text-form-fg-muted">
            {message}
          </FormText>
        </div>

        {retryable && (
          <FormButton
            variant="solid"
            color="primary"
            onClick={handleRetry}
            disabled={isPending}
          >
            {isPending ? "Retrying…" : "Try again"}
          </FormButton>
        )}

        {error.digest && (
          <FormText variant="p" className="text-xs text-form-fg-muted">
            Reference: <code>{error.digest}</code>
          </FormText>
        )}
      </div>
    </FormThemeContainer>
  );
}
