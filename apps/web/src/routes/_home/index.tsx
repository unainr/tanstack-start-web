import PhonePreview from "#/components/mobile-view";
import { useGenerateApp } from "#/hooks/usechat";
import { buildSnackFiles, SAMPLE_APP, type GeneratedApp } from "#/lib/build-files"; 
import { createFileRoute } from "@tanstack/react-router";

import { useMemo, useState } from "react";

export const Route = createFileRoute("/_home/")({ component: App });

function App() {
	const [app, setApp] = useState<GeneratedApp>(SAMPLE_APP);
	const [hasGenerated, setHasGenerated] = useState(false);
	const [prompt, setPrompt] = useState("");

	const generate = useGenerateApp();
	const files = useMemo(() => buildSnackFiles(app), [app]);

	function handleGenerate() {
		if (!prompt.trim() || generate.isPending) return;

		generate.mutate(
			{
				prompt,
				previous: hasGenerated
					? (app as unknown as NonNullable<
							Parameters<typeof generate.mutate>[0]["previous"]
						>)
					: undefined, // edits build on the current app
			},
			{
				onSuccess: (data) => {
					setApp(data as unknown as GeneratedApp);
					setHasGenerated(true);
					setPrompt("");
				},
			},
		);
	}
	return (
		<main className="flex min-h-screen flex-col items-center gap-8 bg-neutral-950 p-10 text-white lg:flex-row lg:items-start lg:justify-center">
			<div className="flex w-full max-w-md flex-col gap-3">
				<h1 className="text-xl font-semibold">{app.name}</h1>
				<textarea
					value={prompt}
					onChange={(e) => setPrompt(e.target.value)}
					placeholder={
						hasGenerated
							? "Describe a change, e.g. add a profile screen"
							: "Describe your app, e.g. a salon booking app with services and bookings"
					}
					rows={4}
					className="rounded-lg bg-neutral-900 p-3 text-sm outline-none"
				/>
				<button
					onClick={handleGenerate}
					disabled={generate.isPending || !prompt.trim()}
					className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-50">
					{generate.isPending
						? "Generating..."
						: hasGenerated
							? "Update app"
							: "Generate app"}
				</button>
				{generate.error && (
					<p className="text-sm text-red-400">{generate.error.message}</p>
				)}
				<p className="text-xs text-neutral-500">
					Screens: {app.screens.map((s) => s.name).join(", ")}
				</p>
			</div>

			<PhonePreview files={files} />
		</main>
	);
}
