import { z } from "zod";
import { toolDescriptions, ToolName, toolSchemas } from "../../tools/tools";
import { buildSystemPrompt } from "../utils";


// Vapi renames and retires models over time (their docs have a migration guide).
// If a call fails with a model error, update these in one place.
const VAPI_MODEL = { provider: "openai", model: "gpt-4o" };
const TRANSCRIBER = { provider: "deepgram", model: "nova-2", language: "en" };
const VOICE = { provider: "vapi", version: 2, voiceId: "Elliot" };

const VOICE_RULES = `

You are speaking on a phone-style voice call, so:
- Use short, natural spoken sentences. No lists, bullets, markdown or emojis.
- Ask one question at a time.
- Say times the way people speak ("ten thirty in the morning"), but pass the exact tool values to the tools.
- Offer at most three times at once.
- Always read the phone number back digit by digit and wait for the customer to confirm it is right.
- If you are unsure of the name's spelling, ask them to spell it.
- Never read out ids or technical values.`;

export function buildVoiceAssistant(opts: {
	salon: { name: string; timezone: string; currency: string; phone: string | null };
	apiUrl: string;
	token: string;
}) {
	const { salon, apiUrl, token } = opts;

	const tools = (Object.keys(toolSchemas) as ToolName[]).map((name) => {
		const { $schema: _omit, ...parameters } = z.toJSONSchema(toolSchemas[name]) as Record<string, unknown>;
		return {
			type: "function",
			function: { name, description: toolDescriptions[name], parameters },
			server: {
				url: `${apiUrl}/api/voice/tools`,
				// inline assistants get no Vapi-side credential, so we authenticate ourselves
				headers: { Authorization: `Bearer ${token}` },
			},
		};
	});

	return {
		name: `${salon.name} receptionist`.slice(0, 40),
		firstMessage: `Hi, welcome to ${salon.name}! How can I help you today?`,
		model: {
			...VAPI_MODEL,
			temperature: 0.3,
			messages: [{ role: "system", content: buildSystemPrompt(salon) + VOICE_RULES }],
			tools,
		},
		voice: VOICE,
		transcriber: TRANSCRIBER,
		maxDurationSeconds: 600, // caps cost per call
	};
}