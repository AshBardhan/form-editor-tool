"use client";

import { RouteError } from "@/components/layout";

export default function Error(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <RouteError {...props} backHref="/forms" />;
}
