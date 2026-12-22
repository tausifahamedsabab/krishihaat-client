import { Button } from "@/components/ui/button";
import { ErrorScreen } from "@/components/ui/error-screen";

export default function NotFoundPage() {
  return (
    <ErrorScreen
      code="Error 404"
      title="This field is empty"
      description="The page you are looking for has not sprouted here — it may have moved, sold out, or never been planted."
      illustrationSrc="/images/design/scarecrow-illustration.webp"
      illustrationAlt="Illustration of a scarecrow keeping watch over a harvested field"
      illustrationRotation="-rotate-3"
      primaryAction={
        <Button href="/" size="lg">
          Back to Home
        </Button>
      }
      secondaryAction={
        <Button href="/batches" variant="outline" size="lg">
          Browse Harvests
        </Button>
      }
    />
  );
}
