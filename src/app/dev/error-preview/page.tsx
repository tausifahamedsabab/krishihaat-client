import { notFound } from "next/navigation";
import { ErrorPreviewClient } from "./preview-client";

export const dynamic = "force-dynamic";

export default function ErrorPreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return <ErrorPreviewClient />;
}
