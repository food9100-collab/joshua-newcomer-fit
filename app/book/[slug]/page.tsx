import BookClient from "./BookClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function BookPage({ params }: { params: { slug: string } }) {
  return <BookClient slug={params.slug} />;
}