import { createFileRoute } from "@tanstack/react-router";

import AboutSection from "#/modules/home/ui/components/about-section";

export const Route = createFileRoute("/_home/about")({
	component: About,
});



function About() {
	return (
		<>
		<AboutSection/>
		</>
	);
}
