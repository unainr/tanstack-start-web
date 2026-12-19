import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { nanoid } from "nanoid";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ChatPanel({
	slug,
	salonName,
}: {
	slug: string;
	salonName: string;
}) {
	const [chatId] = useState(() => nanoid());
	const [input, setInput] = useState("");
	const bottomRef = useRef<HTMLDivElement>(null);

	const transport = useMemo(
		() =>
			new DefaultChatTransport({
				api: `${import.meta.env.VITE_API_URL}/api/public/salons/${slug}/chat`,
			}),
		[slug],
	);

	const { messages, sendMessage, status, error } = useChat<UIMessage>({
		id: chatId,
		transport,
		messages: [
			{
				id: "greeting",
				role: "assistant",
				parts: [
					{
						type: "text",
						text: `Hi! Welcome to ${salonName}. Which service would you like to book?`,
					},
				],
			},
		],
	});

	const busy = status === "submitted" || status === "streaming";

	useEffect(() => {
		bottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages, status]);

	const textOf = (m: (typeof messages)[number]) =>
		m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");

	const submit = (e: React.FormEvent) => {
		e.preventDefault();
		const text = input.trim();
		if (!text || busy) return;
		sendMessage({ text });
		setInput("");
	};

	return (
		<div className="flex h-112 flex-col rounded-lg border">
			<div className="flex-1 space-y-3 overflow-y-auto p-4">
				{messages.map((m) => {
					const text = textOf(m);
					if (!text) return null; // tool-only steps have no text to show
					const mine = m.role === "user";
					return (
						<div
							key={m.id}
							className={mine ? "flex justify-end" : "flex justify-start"}>
							<div
								className={
									"max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm " +
									(mine ? "bg-primary text-primary-foreground" : "bg-muted")
								}>
								{text}
							</div>
						</div>
					);
				})}

				{busy && (
					<div className="flex justify-start">
						<div className="rounded-2xl bg-muted px-4 py-2">
							<Loader2 className="size-4 animate-spin text-muted-foreground" />
						</div>
					</div>
				)}

				{error && (
					<p className="text-center text-sm text-destructive">
						Something went wrong. Please try again, or contact the salon
						directly.
					</p>
				)}
				<div ref={bottomRef} />
			</div>

			<form onSubmit={submit} className="flex gap-2 border-t p-3">
				<Input
					value={input}
					onChange={(e) => setInput(e.target.value)}
					placeholder="Type your message..."
					autoComplete="off"
					disabled={busy}
				/>
				<Button type="submit" size="icon" disabled={busy || !input.trim()}>
					<Send className="size-4" />
				</Button>
			</form>
		</div>
	);
}
