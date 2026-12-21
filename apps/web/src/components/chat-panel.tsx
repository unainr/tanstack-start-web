import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { nanoid } from "nanoid";
import { AlertCircle, ArrowUp, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "./ui/textarea";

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
	bookingCode?: string; // NEW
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
@keyframes chat-in{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
@keyframes chat-live{0%{box-shadow:0 0 0 0 rgb(34 197 94 / .5)}70%,100%{box-shadow:0 0 0 7px rgb(34 197 94 / 0)}}
@keyframes chat-dot{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-3px);opacity:1}}
@keyframes chat-pop{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.12)}100%{transform:scale(1);opacity:1}}
.chat-in{animation:chat-in .35s cubic-bezier(.2,.9,.3,1.1) both}
.chat-live{animation:chat-live 2s ease-out infinite}
.chat-dot{animation:chat-dot 1s ease-in-out infinite}
.chat-pop{animation:chat-pop .45s cubic-bezier(.2,.9,.3,1.3) .1s both}
.chat-scroll{scrollbar-width:thin;scrollbar-color:transparent transparent}
.chat-scroll:hover{scrollbar-color:rgb(0 0 0 / .15) transparent}
@media (prefers-reduced-motion:reduce){.chat-in,.chat-live,.chat-dot,.chat-pop{animation:none!important}}
`;

// one label/value row inside the booking receipt
function Row({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex items-baseline justify-between gap-4 text-sm">
			<span className="text-muted-foreground">{label}</span>
			<span className="text-right font-medium">{value}</span>
		</div>
	);
}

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
		(status === "streaming" && (lastPart?.type !== "text" || !lastPart.text));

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
			<div className="relative flex items-center gap-3 border-b bg-linear-to-b from-primary/8 to-transparent px-4 py-3.5">
				<span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm ring-4 ring-primary/10">
					<Sparkles className="size-4.5" />
				</span>
				<div className="min-w-0">
					<p className="text-sm font-semibold leading-tight">AI receptionist</p>
					<p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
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
				className="chat-scroll flex-1 space-y-2 overflow-y-auto scroll-smooth px-4 py-4 mask-[linear-gradient(to_bottom,transparent,black_20px)]">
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
											"chat-in max-w-[82%] whitespace-pre-wrap wrap-break-word px-3.5 py-2.5 text-sm leading-relaxed " +
											(mine
												? "rounded-2xl rounded-br-sm bg-primary text-primary-foreground shadow-sm"
												: "rounded-2xl rounded-bl-sm border bg-muted/60 text-foreground")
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
									className="chat-in my-2 overflow-hidden rounded-2xl border border-primary/25 bg-card shadow-sm">
									{/* confirmation header */}
									<div className="flex items-center gap-3 bg-primary/10 px-4 py-3">
										<span className="chat-pop flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
											<Check className="size-4" strokeWidth={3} />
										</span>
										<p className="text-sm font-semibold">You're booked!</p>
									</div>

									{/* details */}
									<div className="space-y-2 px-4 py-3.5">
										<Row label="Service" value={booked.service} />
										<Row
											label="When"
											value={`${prettyDate(booked.date)}, ${booked.time}`}
										/>
										{booked.staff && <Row label="With" value={booked.staff} />}
										<Row label="Price" value={booked.price} />
									</div>

									{/* NEW: paste here */}
									{booked.bookingCode && (
										<div className="border-t border-dashed bg-muted/40 px-4 py-3 text-center">
											<p className="text-xs text-muted-foreground">
												Booking code
											</p>
											<p className="mt-0.5 font-mono text-lg font-semibold tracking-[0.25em]">
												{booked.bookingCode}
											</p>
											<p className="mt-0.5 text-xs text-muted-foreground">
												Keep it to change this booking
											</p>
										</div>
									)}
								</div>
							);
						}

						return null; // other tool steps have nothing to show
					});
				})}

				{/* quick replies, only before the customer has written anything */}
				{messages.length === 1 && (
					<div className="flex flex-wrap gap-2 pt-2">
						{SUGGESTIONS.map((s) => (
							<button
								key={s}
								type="button"
								onClick={() => send(s)}
								className="chat-in rounded-full border border-primary/25 bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-all hover:border-primary/50 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95">
								{s}
							</button>
						))}
					</div>
				)}

				{waiting && (
					<div className="flex justify-start">
						<div
							className="chat-in flex items-center gap-1 rounded-2xl rounded-bl-sm border bg-muted/60 px-4 py-3"
							aria-label="Typing">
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
						<div className="chat-in flex max-w-[85%] items-start gap-2 rounded-2xl rounded-bl-sm border border-destructive/20 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
							<AlertCircle className="mt-0.5 size-4 shrink-0" />
							<span>
								Something went wrong. Please try again, or contact the salon
								directly.
							</span>
						</div>
					</div>
				)}
			</div>

			{/* input */}
			<form onSubmit={submit} className="border-t bg-card p-3">
				<div className="flex items-end gap-2 rounded-2xl border bg-background py-1.5 pl-4 pr-1.5 transition-shadow focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/25">
					<Textarea
						value={input}
						onChange={(e) => setInput(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
								e.preventDefault();
								send(input);
								setInput("");
							}
						}}
						placeholder="Type your message..."
						aria-label="Message"
						autoComplete="off"
						maxLength={500}
						rows={1}
						className="field-sizing-content h-auto min-h-8 max-h-32 resize-none overflow-y-auto border-0 bg-transparent px-0 py-1.5 text-sm leading-5 shadow-none focus-visible:ring-0 dark:bg-transparent"
					/>
					<Button
						type="submit"
						size="icon"
						aria-label="Send"
						className="size-8 shrink-0 rounded-full transition-transform active:scale-90 disabled:opacity-40"
						disabled={busy || !input.trim()}>
						<ArrowUp className="size-4" />
					</Button>
				</div>
			</form>
		</div>
	);
}