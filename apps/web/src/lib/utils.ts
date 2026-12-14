export { cn } from "cn"
export const STORE = `import React, { createContext, useContext, useState, useCallback } from "react";

const Ctx = createContext(null);

export function SharedProvider({ children }) {
  const [data, setData] = useState({});
  return <Ctx.Provider value={{ data, setData }}>{children}</Ctx.Provider>;
}

// shared state across screens: const [cart, setCart] = useShared("cart", []);
export function useShared(key, initial) {
  const { data, setData } = useContext(Ctx);
  const value = key in data ? data[key] : initial;
  const set = useCallback(
    (next) =>
      setData((d) => {
        const prev = key in d ? d[key] : initial;
        return { ...d, [key]: typeof next === "function" ? next(prev) : next };
      }),
    [key]
  );
  return [value, set];
}
`;

export const UI_KIT = `import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  ActivityIndicator,
  Platform,
  StatusBar,
  KeyboardAvoidingView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../theme";

const c = theme.colors;
const TOP = Platform.OS === "android" ? (StatusBar.currentHeight || 24) + 8 : 52;

export function Icon({ name, size = 22, color = c.text }) {
  return <Ionicons name={name} size={size} color={color} />;
}

export function T({ variant = "body", muted, bold, color, style, children, ...rest }) {
  const size = theme.font[variant] || theme.font.body;
  const heavy = variant === "h1" || variant === "h2" || variant === "h3" || bold;
  return (
    <Text
      style={[{ fontSize: size, color: color || (muted ? c.textMuted : c.text), fontWeight: heavy ? "700" : "400" }, style]}
      {...rest}
    >
      {children}
    </Text>
  );
}

export function Screen({ children, scroll = true, padded = true, style }) {
  const pad = padded ? theme.space.md : 0;
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle={theme.isDark ? "light-content" : "dark-content"} />
      {scroll ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingTop: TOP, paddingHorizontal: pad, paddingBottom: theme.space.xl }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={style}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[{ flex: 1, paddingTop: TOP, paddingHorizontal: pad }, style]}>{children}</View>
      )}
    </KeyboardAvoidingView>
  );
}

export function Header({ title, subtitle, onBack, right }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: theme.space.md }}>
      {onBack ? (
        <TouchableOpacity
          onPress={onBack}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: c.surface,
            borderWidth: 1,
            borderColor: c.border,
            marginRight: 12,
          }}
        >
          <Icon name="chevron-back" size={20} />
        </TouchableOpacity>
      ) : null}
      <View style={{ flex: 1 }}>
        <T variant="h1">{title}</T>
        {subtitle ? <T muted style={{ marginTop: 2 }}>{subtitle}</T> : null}
      </View>
      {right}
    </View>
  );
}

export function Card({ children, onPress, style }) {
  const Wrap = onPress ? TouchableOpacity : View;
  return (
    <Wrap
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        {
          backgroundColor: c.surface,
          borderRadius: theme.radius.lg,
          padding: theme.space.md,
          borderWidth: 1,
          borderColor: c.border,
          marginBottom: theme.space.md,
        },
        theme.shadow,
        style,
      ]}
    >
      {children}
    </Wrap>
  );
}

export function Button({ title, onPress, variant = "primary", icon, loading, disabled, style }) {
  const bg =
    variant === "primary" ? c.primary : variant === "danger" ? c.danger : variant === "secondary" ? c.surface : "transparent";
  const fg =
    variant === "primary" ? c.onPrimary : variant === "danger" ? "#ffffff" : variant === "secondary" ? c.text : c.primary;
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 14,
          paddingHorizontal: 20,
          borderRadius: theme.radius.md,
          backgroundColor: bg,
          opacity: disabled ? 0.5 : 1,
          borderWidth: variant === "secondary" ? 1 : 0,
          borderColor: c.border,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={18} color={fg} /> : null}
          <Text style={{ color: fg, fontWeight: "700", fontSize: theme.font.body, marginLeft: icon ? 8 : 0 }}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

export function Input({ label, icon, style, ...props }) {
  return (
    <View style={{ marginBottom: theme.space.md }}>
      {label ? <T variant="small" muted style={{ marginBottom: 6 }}>{label}</T> : null}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: c.surface,
          borderRadius: theme.radius.md,
          borderWidth: 1,
          borderColor: c.border,
          paddingHorizontal: 14,
        }}
      >
        {icon ? <Icon name={icon} size={18} color={c.textMuted} /> : null}
        <TextInput
          placeholderTextColor={c.textMuted}
          style={[{ flex: 1, paddingVertical: 14, marginLeft: icon ? 8 : 0, color: c.text, fontSize: theme.font.body }, style]}
          {...props}
        />
      </View>
    </View>
  );
}

export function Badge({ text, tone = "primary" }) {
  const color = tone === "success" ? c.success : tone === "danger" ? c.danger : tone === "muted" ? c.textMuted : c.primary;
  return (
    <View
      style={{
        alignSelf: "flex-start",
        backgroundColor: color + "22",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: theme.radius.pill,
      }}
    >
      <T variant="tiny" bold color={color}>{text}</T>
    </View>
  );
}

export function Avatar({ name = "?", uri, size = 44 }) {
  if (uri) {
    return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.border }} />;
  }
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: c.primary + "22",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <T bold color={c.primary} style={{ fontSize: size * 0.38 }}>{initials}</T>
    </View>
  );
}

export function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: theme.radius.pill,
        marginRight: 8,
        backgroundColor: active ? c.primary : c.surface,
        borderWidth: 1,
        borderColor: active ? c.primary : c.border,
      }}
    >
      <T variant="small" bold color={active ? c.onPrimary : c.text}>{label}</T>
    </TouchableOpacity>
  );
}

export function HScroll({ children }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: theme.space.sm }}>
      {children}
    </ScrollView>
  );
}

export function ListItem({ title, subtitle, left, right, onPress }) {
  const Wrap = onPress ? TouchableOpacity : View;
  return (
    <Wrap activeOpacity={0.8} onPress={onPress} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 12 }}>
      {left ? <View style={{ marginRight: 12 }}>{left}</View> : null}
      <View style={{ flex: 1 }}>
        <T bold>{title}</T>
        {subtitle ? <T variant="small" muted>{subtitle}</T> : null}
      </View>
      {right ? right : onPress ? <Icon name="chevron-forward" size={18} color={c.textMuted} /> : null}
    </Wrap>
  );
}

export function SectionTitle({ title, action, onAction }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: theme.space.md,
        marginBottom: theme.space.sm,
      }}
    >
      <T variant="h3">{title}</T>
      {action ? (
        <TouchableOpacity onPress={onAction}>
          <T variant="small" bold color={c.primary}>{action}</T>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function Img({ uri, height = 160, radius, style }) {
  return (
    <Image
      source={{ uri }}
      resizeMode="cover"
      style={[{ width: "100%", height, borderRadius: radius === undefined ? theme.radius.md : radius, backgroundColor: c.border }, style]}
    />
  );
}

export function EmptyState({ icon = "file-tray-outline", title, text }) {
  return (
    <View style={{ alignItems: "center", paddingVertical: 48 }}>
      <Icon name={icon} size={44} color={c.textMuted} />
      <T variant="h3" style={{ marginTop: 12 }}>{title}</T>
      {text ? <T muted style={{ marginTop: 4, textAlign: "center" }}>{text}</T> : null}
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: c.border, marginVertical: theme.space.sm }} />;
}
`;

export const APP_SHELL = `import React, { useState } from "react";
import { View, TouchableOpacity } from "react-native";
import { theme } from "./theme";
import { Icon, T } from "./components/ui";
import { SharedProvider } from "./store";
__IMPORTS__

const SCREENS = { __SCREENS__ };
const TABS = __TABS__;
const c = theme.colors;

export default function App() {
  const [stack, setStack] = useState([{ name: "__FIRST__", params: {} }]);
  const top = stack[stack.length - 1];
  const Screen = SCREENS[top.name];

  const navigate = (name, params) => {
    if (!SCREENS[name]) return;
    const isTab = TABS.some((t) => t.name === name);
    const entry = { name: name, params: params || {} };
    setStack(isTab ? [entry] : [...stack, entry]);
  };
  const goBack = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));

  return (
    <SharedProvider>
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <View style={{ flex: 1 }}>
          <Screen
            key={stack.length + ":" + top.name}
            navigate={navigate}
            goBack={goBack}
            canGoBack={stack.length > 1}
            params={top.params}
          />
        </View>
        {TABS.length > 0 && (
          <View
            style={{
              flexDirection: "row",
              backgroundColor: c.surface,
              borderTopWidth: 1,
              borderTopColor: c.border,
              paddingBottom: 16,
              paddingTop: 6,
            }}
          >
            {TABS.map((t) => {
              const active = top.name === t.name;
              return (
                <TouchableOpacity key={t.name} style={{ flex: 1, alignItems: "center", paddingVertical: 6 }} onPress={() => navigate(t.name)}>
                  <Icon name={t.icon} size={22} color={active ? c.primary : c.textMuted} />
                  <T variant="tiny" bold={active} color={active ? c.primary : c.textMuted} style={{ marginTop: 2 }}>
                    {t.label}
                  </T>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
    </SharedProvider>
  );
}
`;