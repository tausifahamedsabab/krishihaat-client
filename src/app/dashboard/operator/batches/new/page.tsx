import { BatchForm } from "@/components/features/operator/batch-form";

export default function NewBatchPage() {
  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Add Batch</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Create Harvest Batch
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Publish a seasonal lot for kilogram pre-orders. It starts Open with availability equal to your total quantity.
      </p>
      <div className="mt-8">
        <BatchForm mode="create" />
      </div>
    </div>
  );
}
