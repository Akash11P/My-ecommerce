export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="container mx-auto p-6">
      <h1 className="text-2xl font-bold">Product Detail: {id}</h1>
    </main>
  );
}
