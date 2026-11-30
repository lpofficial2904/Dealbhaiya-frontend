import { notFound } from "next/navigation";
import ContentPage from "../../components/ContentPage";
import { readApi } from "../../server/api";
import { buildMetadata } from "../../server/metadata";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { site } = await readApi("/site");
  if (!site.pages[slug]) notFound();
  return buildMetadata(`/${slug}`);
}

export default async function ContentRoute({ params }) {
  const { slug } = await params;
  const { site } = await readApi("/site");
  if (!site.pages[slug]?.published) notFound();
  return <ContentPage slug={slug} />;
}
