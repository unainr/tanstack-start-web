import { createFileRoute } from "@tanstack/react-router";

import OrbitHero from "#/modules/home/ui/components/hero-section";

export const Route = createFileRoute("/_home/")({ component: LandingPage });

function LandingPage() {
	return (
		<OrbitHero
  primaryHref="/salons"   // your create or sign-up route
  secondaryHref="#how-it-works"
/>
	);
}
