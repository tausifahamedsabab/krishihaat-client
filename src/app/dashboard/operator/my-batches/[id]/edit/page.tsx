import { BatchForm } from "@/components/features/operator/batch-form";

interface EditBatchPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditBatchPage({ params }: EditBatchPageProps) {
  const { id } = await params;

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Edit Batch</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Edit Harvest Batch
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Only open batches can be edited, and total quantity cannot drop below what has already been sold.
      </p>
      <div className="mt-8">
        <BatchForm mode="edit" batchId={id} />
      </div>
    </div>
  );
}
