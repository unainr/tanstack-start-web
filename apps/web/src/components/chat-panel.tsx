import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { nanoid } from "nanoid";
import { ArrowUp, Check, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const SUGGESTIONS = [
	"I'd like to book an appointment",
	"What services do you offer?",
	"Who works here?",
];

type Booked = {
	service: string;
	staff: string;
	date: string;
	time: string;
	price: string;
};

// the booking tool's successful result, if this part is one
function bookedOf(part: UIMessage["parts"][number]): Booked | null {
	if (part.type !== "tool-createBooking") return null;
	const p = part as unknown as {
		state?: string;
		output?: { success?: boolean } & Partial<Booked>;
	};
	if (p.state === "output-available" && p.output?.success) {
		return p.output as Booked;
	}
	return null;
}

// "2026-12-21" -> "Mon, 21 Dec"
function prettyDate(date: string) {
	const d = new Date(`${date}T12:00:00`);
	if (Number.isNaN(d.getTime())) return date;
	return d.toLocaleDateString(undefined, {
		weekday: "short",
		day: "numeric",
		month: "short",
	});
}

const CSS = `
@keyframes chat-in{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
@keyframes chat-live{0%{box-shadow:0 0 0 0 rgb(34 197 94 / .5)}70%,100%{box-shadow:0 0 0 7px rgb(34 197 94 / 0)}}
@keyframes chat-dot{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-4px);opacity:1}}
.chat-in{animation:chat-in .4s cubic-bezier(.2,.9,.3,1.2) both}
.chat-live{animation:chat-live 2s ease-out infinite}
.chat-dot{animation:chat-dot 1s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.chat-in,.chat-live,.chat-dot{animation:none!important}}
`;

export function ChatPanel({
	slug,
	salonName,
}: {
	slug: string;
	salonName: string;
}) {
	const [chatId] = useState(() => nanoid());
	const [input, setInput] = useState("");
	const listRef = useRef<HTMLDivElement>(null);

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

	// show the typing dots while waiting or while a tool runs, not while text is streaming in
	const lastPart = messages.at(-1)?.parts.at(-1);
	const waiting =
		status === "submitted" ||
		(status === "streaming" &&
			(lastPart?.type !== "text" || !lastPart.text));

	// scroll only the message list, never the whole page
	useEffect(() => {
		const el = listRef.current;
		if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
	}, [messages, status]);

	const send = (text: string) => {
		const value = text.trim();
		if (!value || busy) return;
		sendMessage({ text: value });
	};

	const submit = (e: React.FormEvent) => {
		e.preventDefault();
		send(input);
		setInput("");
	};

	return (
		<div className="flex h-112 flex-col overflow-hidden rounded-3xl border bg-card shadow-2xl shadow-primary/15">
			<style>{CSS}</style>

			{/* header */}
			<div className="flex items-center gap-3 border-b px-4 py-3.5">
				<span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
					<Sparkles className="size-4" />
				</span>
				<div className="min-w-0">
					<p className="text-sm font-semibold leading-tight">AI receptionist</p>
					<p className="flex items-center gap-1.5 text-xs text-muted-foreground">
						<span className="chat-live size-1.5 shrink-0 rounded-full bg-green-500" />
						<span className="truncate">Online now · {salonName}</span>
					</p>
				</div>
			</div>

			{/* messages */}
			<div
				ref={listRef}
				role="log"
				aria-live="polite"
				className="flex-1 space-y-2.5 overflow-y-auto px-4 py-4 mask-[linear-gradient(to_bottom,transparent,black_20px)]">
				{messages.map((m) => {
					const mine = m.role === "user";
					return m.parts.map((part, i) => {
						const key = `${m.id}-${i}`;

						if (part.type === "text") {
							if (!part.text) return null;
							return (
								<div
									key={key}
									className={mine ? "flex justify-end" : "flex justify-start"}>
									<div
										className={
											"chat-in max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm leading-relaxed " +
											(mine
												? "rounded-br-md bg-primary text-primary-foreground"
												: "rounded-bl-md bg-muted")
										}>
										{part.text}
									</div>
								</div>
							);
						}

						const booked = bookedOf(part);
						if (booked) {
							return (
								<div
									key={key}
									className="chat-in flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-3">
									<span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
										<Check className="size-4" />
									</span>
									<div className="min-w-0 text-sm">
										<p className="font-semibold">You're booked!</p>
										<p className="text-xs text-muted-foreground">
											{booked.service} · {prettyDate(booked.date)}, {booked.time}
											{booked.staff ? ` · with ${booked.staff}` : ""} ·{" "}
											{booked.price}
										</p>
									</div>
								</div>
							);
						}

						return null; // other tool steps have nothing to show
					});
				})}

				{/* quick replies, only before the customer has written anything */}
				{messages.length === 1 && (
					<div className="flex flex-wrap gap-2 pt-1">
						{SUGGESTIONS.map((s) => (
							<button
								key={s}
								type="button"
								onClick={() => send(s)}
								className="rounded-full border bg-card px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted">
								{s}
							</button>
						))}
					</div>
				)}

				{waiting && (
					<div className="flex justify-start">
						<div className="chat-in flex items-center gap-1 rounded-2xl rounded-bl-md bg-muted px-4 py-3">
							{[0, 0.15, 0.3].map((delay) => (
								<span
									key={delay}
									className="chat-dot size-1.5 rounded-full bg-muted-foreground"
									style={{ animationDelay: `${delay}s` }}
								/>
							))}
						</div>
					</div>
				)}

				{error && (
					<div className="flex justify-start">
						<div className="chat-in max-w-[85%] rounded-2xl rounded-bl-md bg-destructive/10 px-3.5 py-2 text-sm text-destructive">
							Something went wrong. Please try again, or contact the salon
							directly.
						</div>
					</div>
				)}
			</div>

			{/* input */}
			<form onSubmit={submit} className="border-t p-3">
				<div className="flex items-center gap-2 rounded-full border bg-background py-1.5 pl-4 pr-1.5 focus-within:ring-2 focus-within:ring-primary/30">
					<Input
						value={input}
						onChange={(e) => setInput(e.target.value)}
						placeholder="Type your message..."
						aria-label="Message"
						autoComplete="off"
						maxLength={500}
						className="h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
					/>
					<Button
						type="submit"
						size="icon"
						aria-label="Send"
						className="size-8 shrink-0 rounded-full"
						disabled={busy || !input.trim()}>
						<ArrowUp className="size-4" />
					</Button>
				</div>
			</form>
		</div>
	);
}