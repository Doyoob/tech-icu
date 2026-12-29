import { redirect } from "next/navigation";
import { getAllArticleSlugs } from "@/lib/articles";

interface LegacyPageProps {
  params: Promise<{ slug: string }>;
}

export default async function LegacyIssueRedirect({ params }: LegacyPageProps) {
  const { slug } = await params;
  const slugs = getAllArticleSlugs();
  const match = slugs.find((articleSlug) => articleSlug.startsWith(slug));
  if (match) {
    redirect(`/articles/${match}`);
  }
  redirect("/");
}
