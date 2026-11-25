import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { DashboardForm, FormBlockType } from "@/lib/types/form";
import { isFieldBasedBlock } from "@/lib/utils/formUtils";
import { FormsDashboard } from "@/components/dashboard/FormsDashboard";
import { auth } from "@/auth";
import { JSX } from "react";
import { FormsHeader } from "@/components/dashboard";
import {
  ErrorState,
  PageContainer,
  PageContent,
  PageHeader,
} from "@/components/layout";
import { describeError } from "@/lib/errors";

export default async function FormsPage(): Promise<JSX.Element> {
  // Require authentication
  const session = await auth();
  if (!session?.user) {
    redirect("/signin");
  }

  const userId = parseInt(session.user.id);
  const isAdmin = session.user.role === "ADMIN";

  let forms;
  try {
    forms = await prisma.form.findMany({
      where: isAdmin ? undefined : { userId },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        views: true,
        createdAt: true,
        publishedAt: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        blocks: {
          select: { id: true, type: true },
        },
        _count: { select: { submissions: true } },
      },
    });
  } catch (error) {
    // Log the real cause server-side; show a specific but friendly message.
    // Rendered here (not thrown) because Next.js strips server error details
    // from error boundaries in production.
    console.error("[FormsPage] Failed to load forms:", error);
    const { title, message, retryable } = describeError(error);

    return (
      <>
        <PageHeader>
          <PageContainer>
            <FormsHeader />
          </PageContainer>
        </PageHeader>
        <PageContent>
          <PageContainer className="h-full">
            <ErrorState
              title={title}
              message={message}
              retryable={retryable}
            />
          </PageContainer>
        </PageContent>
      </>
    );
  }

  const dashboardFormsList: DashboardForm[] = forms.map((form) => ({
    id: form.id,
    slug: form.slug,
    title: form.title,
    status: form.status,
    isAdmin,
    createdBy: isAdmin ? form.user.name || form.user.email : undefined,
    createdAt: form.createdAt.toISOString(),
    publishedAt: form.publishedAt?.toISOString() || null,
    metrics: {
      fields: form.blocks.filter(
        (block) => block.type && isFieldBasedBlock(block.type as FormBlockType),
      ).length,
      views: form.views,
      submissions: form._count.submissions,
    },
  }));

  return <FormsDashboard forms={dashboardFormsList} />;
}
