import { APP_SHELL, STORE, UI_KIT } from "./utils";

  

export type GeneratedApp = {
  name: string;
  concept: string;
  theme: {
    isDark: boolean;
    colors: {
      primary: string;
      onPrimary: string;
      background: string;
      surface: string;
      text: string;
      textMuted: string;
      border: string;
      danger: string;
      success: string;
    };
  };
  screens: {
    name: string;
    label: string;
    icon: string;
    inTabBar: boolean;
    code: string;
  }[];
};

function cleanName(raw: string, index: number, used: Set<string>) {
  let name = raw.replace(/[^A-Za-z0-9]/g, "");
  if (!name) name = `Screen${index + 1}`;
  if (/^[0-9]/.test(name)) name = `S${name}`;
  name = name.charAt(0).toUpperCase() + name.slice(1);
  while (used.has(name)) name = `${name}${index + 1}`;
  used.add(name);
  return name;
}

function buildTheme(theme: GeneratedApp["theme"]) {
  return `export const theme = {
  isDark: ${theme.isDark},
  colors: ${JSON.stringify(theme.colors, null, 2)},
  radius: { sm: 8, md: 14, lg: 22, pill: 999 },
  space: { xs: 4, sm: 8, md: 16, lg: 24, xl: 40 },
  font: { h1: 28, h2: 22, h3: 18, body: 15, small: 13, tiny: 11 },
  shadow: {
    shadowColor: "#000000",
    shadowOpacity: ${theme.isDark ? 0.3 : 0.08},
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
};
`;
}

// turns the AI result into the files Snack needs
export function buildSnackFiles(app: GeneratedApp): Record<string, string> {
  const used = new Set<string>();
  const screens = app.screens.map((s, i) => ({ ...s, name: cleanName(s.name, i, used) }));

  const files: Record<string, string> = {
    "theme.js": buildTheme(app.theme),
    "store.js": STORE,
    "components/ui.js": UI_KIT,
  };
  for (const s of screens) files[`screens/${s.name}.js`] = s.code;

  const imports = screens.map((s) => `import ${s.name} from "./screens/${s.name}";`).join("\n");
  const screenMap = screens.map((s) => s.name).join(", ");
  const tabs = JSON.stringify(
    screens.filter((s) => s.inTabBar).map(({ name, label, icon }) => ({ name, label, icon }))
  );

  files["App.js"] = APP_SHELL.replace("__IMPORTS__", () => imports)
    .replace("__SCREENS__", () => screenMap)
    .replace("__TABS__", () => tabs)
    .replace("__FIRST__", () => screens[0].name);

  return files;
}

// shown before the first generation
export const SAMPLE_APP: GeneratedApp = {
  name: "Glamour Studio",
  concept: "Sample salon booking app.",
  theme: {
    isDark: false,
    colors: {
      primary: "#7C3AED",
      onPrimary: "#FFFFFF",
      background: "#F7F5FB",
      surface: "#FFFFFF",
      text: "#1B1530",
      textMuted: "#6E6A80",
      border: "#E7E3F0",
      danger: "#DC2626",
      success: "#16A34A",
    },
  },
  screens: [
    {
      name: "Home",
      label: "Home",
      icon: "home",
      inTabBar: true,
      code: `import React, { useState } from "react";
import { View } from "react-native";
import { Screen, Header, Card, Img, T, Badge, SectionTitle, Chip, HScroll } from "../components/ui";

const ITEMS = [
  { id: 1, title: "Classic Haircut", price: 25, tag: "Popular" },
  { id: 2, title: "Beard Trim", price: 12, tag: "Quick" },
  { id: 3, title: "Hair Colour", price: 60, tag: "Premium" },
];

export default function Home({ navigate }) {
  const [filter, setFilter] = useState("All");
  return (
    <Screen>
      <Header title="Glamour Studio" subtitle="Book your next visit" />
      <HScroll>
        {["All", "Popular", "Quick", "Premium"].map((f) => (
          <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />
        ))}
      </HScroll>
      <SectionTitle title="Services" />
      {ITEMS.filter((i) => filter === "All" || i.tag === filter).map((i) => (
        <Card key={i.id} onPress={() => navigate("Details", { item: i })}>
          <Img uri={"https://picsum.photos/seed/salon" + i.id + "/600/300"} height={140} />
          <View style={{ marginTop: 12 }}>
            <Badge text={i.tag} />
            <T variant="h3" style={{ marginTop: 6 }}>{i.title}</T>
            <T muted>{"$" + i.price}</T>
          </View>
        </Card>
      ))}
    </Screen>
  );
}
`,
    },
    {
      name: "Profile",
      label: "Profile",
      icon: "person",
      inTabBar: true,
      code: `import React from "react";
import { View } from "react-native";
import { Screen, Header, Card, Avatar, ListItem, Divider, T } from "../components/ui";

export default function Profile() {
  return (
    <Screen>
      <Header title="Profile" />
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Avatar name="Sara Khan" size={56} />
          <View style={{ marginLeft: 14 }}>
            <T variant="h3">Sara Khan</T>
            <T muted>sara@example.com</T>
          </View>
        </View>
      </Card>
      <Card>
        <ListItem title="My bookings" subtitle="2 upcoming" onPress={() => {}} />
        <Divider />
        <ListItem title="Payment methods" onPress={() => {}} />
      </Card>
    </Screen>
  );
}
`,
    },
    {
      name: "Details",
      label: "Details",
      icon: "document",
      inTabBar: false,
      code: `import React, { useState } from "react";
import { View } from "react-native";
import { Screen, Header, Img, T, Button, Badge } from "../components/ui";

export default function Details({ goBack, params }) {
  const item = params.item || { title: "Service", price: 0, tag: "" };
  const [booked, setBooked] = useState(false);
  return (
    <Screen>
      <Header title={item.title} onBack={goBack} />
      <Img uri={"https://picsum.photos/seed/salon" + item.id + "/600/400"} height={220} />
      <View style={{ marginTop: 16 }}>
        <Badge text={item.tag} />
        <T variant="h2" style={{ marginTop: 8 }}>{"$" + item.price}</T>
        <T muted style={{ marginVertical: 12 }}>A relaxing appointment with our most experienced stylists.</T>
        <Button
          title={booked ? "Booked" : "Book now"}
          icon={booked ? "checkmark-circle" : "calendar"}
          disabled={booked}
          onPress={() => setBooked(true)}
        />
      </View>
    </Screen>
  );
}
`,
    },
  ],
};