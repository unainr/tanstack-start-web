import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import z from "zod";
import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";

const hex = (what: string) => z.string().describe(`6-digit hex color like #7C3AED. ${what}`);

const themeSchema = z.object({
  isDark: z.boolean().describe("true for a dark app, false for a light app"),
  colors: z.object({
    primary: hex("Main brand/accent color"),
    onPrimary: hex("Text color readable on top of primary"),
    background: hex("Screen background"),
    surface: hex("Card and input background, slightly different from background"),
    text: hex("Main text"),
    textMuted: hex("Secondary text"),
    border: hex("Subtle borders and dividers"),
    danger: hex("Errors and destructive actions"),
    success: hex("Positive states"),
  }),
});

const screenSchema = z.object({
  name: z
    .string()
    .describe("PascalCase identifier, letters and numbers only, e.g. Home, OrderDetails"),
  label: z.string().describe("Short title shown in the tab bar"),
  icon: z.string().describe("An Ionicons name for the tab, e.g. home, calendar, person"),
  inTabBar: z
    .boolean()
    .describe("true for the 3-4 main screens, false for detail screens opened with navigate()"),
  code: z.string().describe("Complete JavaScript source of this screen file"),
});

const generatedAppSchema = z.object({
  name: z.string().describe("App name"),
  concept: z
    .string()
    .describe(
      "Plan first: target user, visual style, the 3-4 main flows, and which data is shared between screens. 3-6 sentences."
    ),
  theme: themeSchema,
  screens: z.array(screenSchema).min(3).max(7),
});

export type GeneratedApp = z.infer<typeof generatedAppSchema>;

const bodySchema = z.object({
  prompt: z.string().min(1).max(2000),
  previous: generatedAppSchema.optional(), // present when editing an existing app
});

const SYSTEM_PROMPT = `You are a senior mobile product designer and React Native engineer. You generate polished, realistic, multi-screen Expo apps that run in Expo Snack. The result must look like a real app from the App Store, not a demo.

OUTPUT ORDER: write the concept and theme first, then the screens.

WHAT YOU DO NOT WRITE: App.js, theme.js, store.js and components/ui.js already exist. Never write or import anything else. Never import other screens.

EACH SCREEN FILE
- Plain JavaScript, no TypeScript, no markdown fences.
- Starts with these imports as needed:
  import React, { useState } from "react";
  import { View } from "react-native";            (only if you need a raw View)
  import { theme } from "../theme";
  import { Screen, Header, Card, Button, Input, Badge, Avatar, Chip, ListItem, SectionTitle, Img, HScroll, EmptyState, Divider, Icon, T } from "../components/ui";  (import only what you use)
  import { useShared } from "../store";
- Export default function ScreenName({ navigate, goBack, canGoBack, params }) { ... } with the exact screen name.
- Wrap the whole screen in <Screen>. It handles the status bar, safe area, scrolling and keyboard. Never use FlatList or a raw ScrollView for the main content; use .map() inside <Screen>.
- Colors only from theme.colors (never hardcode colors except white/black overlays). Spacing from theme.space, radius from theme.radius.

UI KIT API (props)
- <Screen scroll={true} padded={true}>children</Screen>
- <Header title subtitle onBack right />  (pass onBack={goBack} on detail screens)
- <T variant="h1|h2|h3|body|small|tiny" muted bold color style>text</T>  (use this instead of Text)
- <Card onPress style>children</Card>
- <Button title onPress variant="primary|secondary|ghost|danger" icon="ionicon-name" loading disabled style />
- <Input label icon placeholder value onChangeText secureTextEntry keyboardType />
- <Badge text tone="primary|success|danger|muted" />
- <Avatar name uri size />
- <Chip label active onPress />  inside <HScroll>
- <ListItem title subtitle left right onPress />
- <SectionTitle title action onAction />
- <Img uri height radius style />
- <EmptyState icon title text />
- <Divider />
- <Icon name size color />  (Ionicons)

ICONS: use only common Ionicons names, for example: home, search, heart, person, people, settings, calendar, time, cart, bag, list, grid, chatbubble, notifications, map, location, camera, images, star, cash, card, wallet, add, add-circle, checkmark-circle, trash, create, close, call, mail, fitness, restaurant, car, book, musical-notes, film, sparkles, stats-chart, pricetag, receipt, cut, play, chevron-forward, chevron-back, ellipsis-horizontal.

IMAGES: use https://picsum.photos/seed/<unique-word>/600/400 (change the seed word for each image). Never use other image hosts.

NAVIGATION AND STATE
- navigate("ScreenName") or navigate("ScreenName", { item }) with the exact name of a screen. The target reads data from params, e.g. params.item.
- Tab screens (inTabBar true) switch with the bottom bar. Detail screens (inTabBar false) are opened with navigate() and must show <Header onBack={goBack} />.
- Data that more than one screen needs (cart, favorites, bookings, profile) MUST use const [items, setItems] = useShared("cart", []). Same key = same data everywhere. Local-only UI state uses useState.

QUALITY BAR (follow all)
- 3 to 4 tab screens plus 1 to 3 detail screens. Every screen must be reachable, every navigate() target must exist.
- Each tab screen has real content: header, a search or filter row where it makes sense, 5 to 8 realistic items with names, prices, dates, ratings, and images. No lorem ipsum, no "Item 1".
- Features must work: add to cart or favorite toggles, quantity changes, search filtering, form input with validation messages, totals that update, a confirmation state after submit, EmptyState when a list is empty.
- Use visual hierarchy: SectionTitle between groups, Cards with images, Badges for status, Buttons with icons for main actions.
- Home screen should feel like a landing screen of the product, not a list of links.
- Keep each screen under about 180 lines and valid, runnable code. Double-check braces and imports.`;

const app = new Hono<{ Bindings: CloudflareBindings }>()

  .get("/", async (c) => {
    return c.json({ message: "test route Hello world" });
  })

  .post("/", zValidator("json", bodySchema), async (c) => {
    const { prompt, previous } = c.req.valid("json");

    const userPrompt = previous
      ? `Current app (JSON):\n${JSON.stringify(previous)}\n\nChange request: ${prompt}\n\nReturn the complete updated app, keeping everything the change does not affect.`
      : `Build this app: ${prompt}`;

    try {
      const { output } = await generateText({
        model: google("gemini-3.8-flash"), // see the note below about a stronger model
        system: SYSTEM_PROMPT,
        prompt: userPrompt,
        output: Output.object({ schema: generatedAppSchema }),
        maxOutputTokens: 30000,
      });

      if (!output) {
        return c.json({ error: "Model returned no output" }, 500);
      }

      const result: GeneratedApp = output;
      return c.json(result, 200);
    } catch (error) {
      console.error(error);
      return c.json({ error: "Generation failed" }, 500);
    }
  });

export default app;