/**
 * app/(auth)/onboarding.tsx
 * Бүртгэлийн дараа нэг удаа харагддаг хуудас.
 * Mascot + Theme сонгоно → DB-д хадгална → /(home) руу шилжинэ.
 */
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View, ImageBackground
} from "react-native";
import {
  MascotId,
  MASCOTS,
  ThemeId,
  useTheme
} from "../../context/ThemeContext";
import ThemeSceneBg from "../components/ThemeSceneBg";

const { width } = Dimensions.get("window");
const CARD_W = (width - 48 - 12) / 2;

// ── Theme preview cards (SVG-гүйгээр өнгөөр илэрхийлнэ) ───────────────────
const THEME_PREVIEWS: Record<ThemeId, { label: string; image: any }> = {
  hills: { label: "Толгод", image: require("../../assets/images/hills.png") },
  village: {
    label: "Тосгон",
    image: require("../../assets/images/village.png"),
  },
  mosaic: { label: "Мозайк", image: require("../../assets/images/mosaic.png") },
  plain: { label: "Цөл", image: require("../../assets/images/desert.png") },
};

const MASCOT_LIST: MascotId[] = ["panda", "unicorn"];
const THEME_LIST: ThemeId[] = ["hills", "village", "mosaic", "plain"];

export default function OnboardingScreen() {
  const router = useRouter();
  const { setTheme, setMascot, userId } = useTheme();

  const [selMascot, setSelMascot] = useState<MascotId>("panda");
  const [selTheme, setSelTheme] = useState<ThemeId>("village");
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    await setMascot(selMascot);
    await setTheme(selTheme);
    setLoading(false);
    router.replace("/(auth)/setup" as any);
  };

  return (
    <View style={s.container}>
      <ThemeSceneBg />

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={s.title}>
          {"Оки найз болон дэлгэцнийхээ\nзургийг сонгоорой!"}
        </Text>

        {/* ── Mascot сонгох ── */}
        <View style={s.row}>
          {MASCOT_LIST.map((id) => {
            const m = MASCOTS[id];
            const sel = selMascot === id;
            return (
              <TouchableOpacity
                key={id}
                style={[s.mascotCard, sel && s.mascotCardSel]}
                onPress={() => setSelMascot(id)}
                activeOpacity={0.8}
              >
                {sel && (
                  <View style={s.check}>
                    <Text style={s.checkTxt}>{"✓"}</Text>
                  </View>
                )}
                <Text style={s.mascotEmoji}>{m.emoji}</Text>
                <Text style={s.mascotLabel}>{m.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Theme сонгох ── */}
        <View style={s.grid}>
          {THEME_LIST.map((id) => {
            const t = THEME_PREVIEWS[id];
            const sel = selTheme === id;
            return (
              <TouchableOpacity
                key={id}
                style={[s.themeCard, sel && s.themeCardSel]}
                onPress={() => setSelTheme(id)}
                activeOpacity={0.8}
              >
              <ImageBackground
                source={t.image}
                style={StyleSheet.absoluteFillObject}
                resizeMode="cover"
              />
                {sel && (
                  <View style={s.check}>
                    <Text style={s.checkTxt}>{"✓"}</Text>
                  </View>
                )}
                <Text style={s.themeLabel}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Баталгаажуулах товч ── */}
        <TouchableOpacity
          style={s.btn}
          onPress={handleConfirm}
          activeOpacity={0.85}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={s.btnTxt}>{"Баталгаажуулах"}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 48,
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#FF8C00",
    textAlign: "center",
    lineHeight: 32,
    marginBottom: 32,
  },

  // Mascot
  row: { flexDirection: "row", gap: 16, marginBottom: 28 },
  mascotCard: {
    width: 110,
    height: 120,
    backgroundColor: "white",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "transparent",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  mascotCardSel: { borderColor: "#4CAF50" },
  mascotEmoji: { fontSize: 52, marginBottom: 4 },
  mascotLabel: { fontSize: 13, fontWeight: "700", color: "#FF8C00" },

  // Theme grid
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "center",
    marginBottom: 32,
  },
  themeCard: {
    width: CARD_W,
    height: 110,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "transparent",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  themeCardSel: { borderColor: "#4CAF50" },
  themeGradient: { ...StyleSheet.absoluteFillObject },
  themeLabel: {
    position: "absolute",
    top: 10,
    left: 14,
    fontSize: 14,
    fontWeight: "800",
    color: "#FF8C00",
  },

  // Check badge
  check: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  checkTxt: { color: "white", fontSize: 14, fontWeight: "900" },

  // Button
  btn: {
    backgroundColor: "#4CAF50",
    borderRadius: 30,
    paddingVertical: 16,
    paddingHorizontal: 48,
    alignItems: "center",
    elevation: 4,
    shadowColor: "#4CAF50",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  btnTxt: { fontSize: 17, fontWeight: "900", color: "white" },
});
