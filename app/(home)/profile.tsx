/**
 * app/(home)/profile.tsx
 * 1. Хувийн мэдээлэл — нэр, хүйс, улс/аймаг/хот нэг selector бүлэгт
 * 2. Мөчлөгийн мэдээлэл — бүгд selector/picker
 * 3. Theme — 2 багана, зургийн дагуу дэлгэрэнгүй preview
 * 4. Mascot
 */
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  MascotId,
  MASCOTS,
  ThemeId,
  THEMES,
  useTheme,
} from "../../context/ThemeContext";
import { getDb } from "../../lib/db";
import ScrollPicker from "../components/ScrollPicker";

const { width, height } = Dimensions.get("window");
const THEME_W = (width - 48 - 12) / 2;

// ── Улс / Аймаг өгөгдөл ──────────────────────────────────────────────────
const COUNTRY_DATA: Record<string, string[]> = {
  "Монгол 🇲🇳": [
    "Архангай",
    "Баян-Өлгий",
    "Баянхонгор",
    "Булган",
    "Говь-Алтай",
    "Говьсүмбэр",
    "Дархан-Уул",
    "Дорноговь",
    "Дорнод",
    "Дундговь",
    "Завхан",
    "Орхон",
    "Өвөрхангай",
    "Өмнөговь",
    "Сүхбаатар",
    "Сэлэнгэ",
    "Төв",
    "Увс",
    "Улаанбаатар",
    "Ховд",
    "Хөвсгөл",
    "Хэнтий",
  ],
  "Япон 🇯🇵": [
    "Токио",
    "Осака",
    "Киото",
    "Саппоро",
    "Фукуока",
    "Нагоя",
    "Кобе",
    "Кавасаки",
  ],
  "Солонгос 🇰🇷": [
    "Сөүл",
    "Пусан",
    "Инчон",
    "Тэгу",
    "Тэжон",
    "Кванжу",
    "Ульсан",
  ],
  "АНУ 🇺🇸": [
    "Нью-Йорк",
    "Лос-Анжелес",
    "Чикаго",
    "Хьюстон",
    "Финикс",
    "Сиэтл",
    "Бостон",
    "Майами",
  ],
  "Хятад 🇨🇳": [
    "Бээжин",
    "Шанхай",
    "Гуанжоу",
    "Шэньжэн",
    "Чэнду",
    "Ухань",
    "Тяньжин",
  ],
  "Орос 🇷🇺": [
    "Москва",
    "Санкт-Петербург",
    "Новосибирск",
    "Екатеринбург",
    "Казань",
    "Омск",
  ],
  "Герман 🇩🇪": [
    "Берлин",
    "Мюнхен",
    "Гамбург",
    "Кёльн",
    "Франкфурт",
    "Штутгарт",
  ],
  "Франц 🇫🇷": ["Парис", "Марсель", "Лион", "Тулуз", "Ницца", "Бордо"],
  "Их Британи 🇬🇧": [
    "Лондон",
    "Манчестер",
    "Бирмингем",
    "Лидс",
    "Глазго",
    "Ливерпуль",
  ],
  "Австрали 🇦🇺": ["Сидней", "Мельбурн", "Брисбен", "Перт", "Аделаид"],
  "Канад 🇨🇦": ["Торонто", "Ванкувер", "Монреаль", "Калгари", "Оттава"],
  Бусад: ["Бусад"],
};
const COUNTRIES = Object.keys(COUNTRY_DATA);

// Өндөр (50см алхамтай) болон жин жагсаалт
const HEIGHTS = Array.from({ length: 151 }, (_, i) => `${i + 100} см`); // 100–250
const WEIGHTS = Array.from({ length: 181 }, (_, i) => `${i + 20} кг`); // 20–200

// Мөчлөгийн selector өгөгдөл
const CYCLE_DAYS = Array.from({ length: 47 }, (_, i) => `${i + 14} өдөр`); // 14–60
const DURATION_DAYS = Array.from({ length: 14 }, (_, i) => `${i + 1} өдөр`); // 1–14
const MONTHS = Array.from({ length: 12 }, (_, i) => `${i + 1}-р сар`);
const DAYS_LIST = Array.from({ length: 31 }, (_, i) => `${i + 1}`);

// ── helpers ──────────────────────────────────────────────────────────────
function simpleHash(str: string): string {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h = (h << 5) - h + c;
    h = h & h;
  }
  return Math.abs(h).toString(16);
}
function numVal(s: string): number {
  return parseInt(s.replace(/[^0-9]/g, ""));
}

// PickerModal → ScrollPicker component ашиглана (components/ScrollPicker.tsx)

// ── TextEditModal ─────────────────────────────────────────────────────────
function TextModal({
  vis,
  title,
  placeholder,
  value,
  secure,
  onClose,
  onSave,
}: {
  vis: boolean;
  title: string;
  placeholder: string;
  value: string;
  secure?: boolean;
  onClose: () => void;
  onSave: (v: string) => void;
}) {
  const [val, setVal] = useState(value);
  useEffect(() => {
    if (vis) setVal(value);
  }, [vis]);
  return (
    <Modal visible={vis} transparent animationType="fade">
      <View style={em.ov}>
        <View style={em.card}>
          <Text style={em.title}>{title}</Text>
          <TextInput
            style={em.input}
            value={val}
            onChangeText={setVal}
            placeholder={placeholder}
            placeholderTextColor="#AAA"
            secureTextEntry={secure}
            autoCapitalize="none"
            autoFocus
          />
          <View style={em.btns}>
            <TouchableOpacity style={em.cancel} onPress={onClose}>
              <Text style={em.cancelTxt}>Болих</Text>
            </TouchableOpacity>
            <TouchableOpacity style={em.save} onPress={() => onSave(val)}>
              <Text style={em.saveTxt}>Хадгалах</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const em = StyleSheet.create({
  ov: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 24,
    padding: 24,
    width: "100%",
  },
  title: {
    fontSize: 17,
    fontWeight: "900",
    color: "#333",
    marginBottom: 16,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#F4F4F4",
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    color: "#333",
    marginBottom: 16,
  },
  btns: { flexDirection: "row", gap: 10 },
  cancel: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "#F0F0F0",
    alignItems: "center",
  },
  cancelTxt: { fontSize: 15, fontWeight: "700", color: "#666" },
  save: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "#EC407A",
    alignItems: "center",
  },
  saveTxt: { fontSize: 15, fontWeight: "700", color: "white" },
});

// ── SelectRow — нэг мөр дарахад picker нээдэг ────────────────────────────
function SelectRow({
  label,
  value,
  onPress,
  first,
  last,
}: {
  label: string;
  value?: string;
  onPress: () => void;
  first?: boolean;
  last?: boolean;
}) {
  return (
    <>
      <TouchableOpacity
        style={[sr.row, first && sr.first, last && sr.last]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Text style={sr.lbl}>{label}</Text>
        <View style={sr.right}>
          <Text style={[sr.val, !value && sr.placeholder]} numberOfLines={1}>
            {value || "Сонгох"}
          </Text>
          <Text style={sr.arr}>›</Text>
        </View>
      </TouchableOpacity>
      {!last && <View style={sr.div} />}
    </>
  );
}
const sr = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  first: { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  last: { borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
  lbl: { flex: 1, fontSize: 15, fontWeight: "600", color: "#333" },
  right: { flexDirection: "row", alignItems: "center", gap: 4 },
  val: { fontSize: 14, color: "#888", maxWidth: 150, textAlign: "right" },
  placeholder: { color: "#C0C0C0" },
  arr: { fontSize: 22, color: "#CCC" },
  div: { height: 1, backgroundColor: "#F0F0F0", marginHorizontal: 16 },
});

// ── Section ───────────────────────────────────────────────────────────────
function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={s.section}>
      <Text style={s.secTitle}>{title}</Text>
      <View style={s.sectionInner}>{children}</View>
    </View>
  );
}

// ── Theme Preview — зургийн дагуу дэлгэрэнгүй дүрс ──────────────────────────
function ThemePreview({ id }: { id: ThemeId }) {
  const W = THEME_W;

  if (id === "hills")
    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Image
          source={require("../../assets/images/hills.png")}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
      </View>
    );

  if (id === "village")
    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Image
          source={require("../../assets/images/village.png")}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
      </View>
    );
  if (id === "mosaic")
    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Image
          source={require("../../assets/images/mosaic.png")}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
      </View>
    );
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image
        source={require("../../assets/images/desert.png")}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
      />
    </View>
  );
}

function ThemeCard({
  id,
  selected,
  onPress,
}: {
  id: ThemeId;
  selected: boolean;
  onPress: () => void;
}) {
  const labels: Record<ThemeId, string> = {
    hills: "Толгод",
    village: "Тосгон",
    mosaic: "Мозайк",
    plain: "Цөл",
  };
  const t = THEMES[id];
  return (
    <TouchableOpacity
      style={[tc.card, selected && tc.sel]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={tc.preview}>
        <ThemePreview id={id} />
        {selected && (
          <View style={tc.checkBadge}>
            <Text style={tc.checkTxt}>✓</Text>
          </View>
        )}
      </View>
      <View style={[tc.labelRow, { backgroundColor: t.bgTop }]}>
        <Text style={tc.label}>{labels[id]}</Text>
      </View>
    </TouchableOpacity>
  );
}
const tc = StyleSheet.create({
  card: {
    width: THEME_W,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.6)",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  sel: { borderColor: "#4CAF50", borderWidth: 3 },
  preview: { height: 130, position: "relative" },
  checkBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#4CAF50",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  checkTxt: { color: "white", fontSize: 15, fontWeight: "900" },
  labelRow: { paddingHorizontal: 12, paddingVertical: 9 },
  label: {
    fontSize: 14,
    fontWeight: "900",
    color: "white",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});

// ── MAIN ──────────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const { theme, mascot, setTheme, setMascot, userId } = useTheme();
  const [info, setInfo] = useState<any>(null);
  const [pp, setPP] = useState<any>(null);
  const [loading, setLoad] = useState(true);
  const [uid, setUid] = useState<string | null>(null);

  // Active picker state
  const [picker, setPicker] = useState<{
    vis: boolean;
    title: string;
    items: string[];
    selected: string;
    onSelect: (v: string) => void;
  }>({ vis: false, title: "", items: [], selected: "", onSelect: () => {} });

  const [textModal, setTextModal] = useState<{
    vis: boolean;
    field: string;
    title: string;
    placeholder: string;
    value: string;
    secure?: boolean;
  }>({ vis: false, field: "", title: "", placeholder: "", value: "" });

  // ── Load ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const load = async (id: string) => {
      setUid(id);
      try {
        const db = await getDb();
        const row = await db.getFirstAsync<any>(
          "SELECT * FROM user WHERE id=?",
          [id],
        );
        setInfo(row);
        const p = await db.getFirstAsync<any>(
          "SELECT * FROM period_profile WHERE user_id=?",
          [id],
        );
        setPP(p);
      } catch (e) {
        console.warn(e);
      }
      setLoad(false);
    };
    if (userId) load(userId);
    else
      setTimeout(async () => {
        try {
          const db = await getDb();
          const u = await db.getFirstAsync<any>(
            "SELECT * FROM user ORDER BY created_at DESC LIMIT 1",
          );
          if (u) load(u.id);
          else setLoad(false);
        } catch {
          setLoad(false);
        }
      }, 300);
  }, [userId]);

  // ── Save to DB ──────────────────────────────────────────────────────────
  const saveUser = async (field: string, val: any) => {
    const id = uid;
    if (!id) return;
    try {
      const db = await getDb();
      await db.runAsync(`UPDATE user SET ${field}=? WHERE id=?`, [val, id]);
      setInfo((p: any) => ({ ...p, [field]: val }));
    } catch (e) {
      console.warn("saveUser", e);
    }
  };

  const savePP = async (field: string, val: any) => {
    const id = uid;
    if (!id) return;
    try {
      const db = await getDb();
      await db.runAsync(
        `INSERT INTO period_profile (user_id,${field}) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET ${field}=excluded.${field}`,
        [id, val],
      );
      setPP((p: any) => ({ ...(p ?? { user_id: id }), [field]: val }));
    } catch (e) {
      console.warn("savePP", e);
    }
  };

  // ── Open picker helper ──────────────────────────────────────────────────
  const openPicker = (
    title: string,
    items: string[],
    selected: string,
    onSelect: (v: string) => void,
  ) => {
    setPicker({ vis: true, title, items, selected, onSelect });
  };
  const closePicker = () => setPicker((p) => ({ ...p, vis: false }));

  const openText = (
    field: string,
    title: string,
    placeholder: string,
    value: string,
    secure?: boolean,
  ) =>
    setTextModal({
      vis: true,
      field,
      title,
      placeholder,
      value: value || "",
      secure,
    });
  const closeText = () => setTextModal((m) => ({ ...m, vis: false }));

  const saveText = async (val: string) => {
    const id = uid;
    if (!id || !val.trim()) {
      closeText();
      return;
    }
    try {
      const db = await getDb();
      if (textModal.field === "password") {
        closeText();
        Alert.prompt(
          "Хуучин нууц үг",
          "",
          async (old) => {
            if (!old) return;
            const ok = await db.getFirstAsync<any>(
              "SELECT id FROM user WHERE id=? AND password=?",
              [id, simpleHash(old)],
            );
            if (!ok) {
              Alert.alert("Алдаа", "Хуучин нууц үг буруу");
              return;
            }
            if (val.length < 8) {
              Alert.alert("Алдаа", "8+ тэмдэгт байх ёстой");
              return;
            }
            await db.runAsync("UPDATE user SET password=? WHERE id=?", [
              simpleHash(val),
              id,
            ]);
            Alert.alert("Амжилттай", "Нууц үг өөрчлөгдлөө");
          },
          "secure-text",
        );
        return;
      }
      await db.runAsync(`UPDATE user SET ${textModal.field}=? WHERE id=?`, [
        val.trim(),
        id,
      ]);
      setInfo((p: any) => ({ ...p, [textModal.field]: val.trim() }));
    } catch {}
    closeText();
  };

  const gLabel = (g: string) =>
    g === "Эрэгтэй" ? "♂ Эрэгтэй" : g === "Эмэгтэй" ? "♀ Эмэгтэй" : g || "—";
  const provinces = info?.country ? (COUNTRY_DATA[info.country] ?? []) : [];

  return (
    <View style={s.container}>
      <LinearGradient
        colors={[theme.bgTop, theme.bgBottom] as [string, string]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={s.pageTitle}>👤 Профайл</Text>

        {/* ── 1. Хувийн мэдээлэл ── */}
        <Section title="🙋 Хувийн мэдээлэл">
          {loading ? (
            <ActivityIndicator color="#EC407A" style={{ marginVertical: 16 }} />
          ) : info ? (
            <>
              {/* Нэр */}
              <TouchableOpacity
                style={[sr.row, sr.first]}
                onPress={() =>
                  openText("name", "Нэр өөрчлөх", "Шинэ нэр", info.name)
                }
                activeOpacity={0.7}
              >
                <Text style={sr.lbl}>Нэр</Text>
                <View style={sr.right}>
                  <Text style={sr.val}>{info.name}</Text>
                  <Text style={sr.arr}>›</Text>
                </View>
              </TouchableOpacity>
              <View style={sr.div} />
              {/* Хүйс */}
              <TouchableOpacity
                style={sr.row}
                onPress={() =>
                  openPicker(
                    "Хүйс сонгох",
                    ["Эмэгтэй", "Эрэгтэй", "Бусад"],
                    info.gender || "",
                    (v) => saveUser("gender", v),
                  )
                }
                activeOpacity={0.7}
              >
                <Text style={sr.lbl}>Хүйс</Text>
                <View style={sr.right}>
                  <Text style={[sr.val, !info.gender && sr.placeholder]}>
                    {gLabel(info.gender)}
                  </Text>
                  <Text style={sr.arr}>›</Text>
                </View>
              </TouchableOpacity>
              <View style={sr.div} />
              {/* Улс */}
              <TouchableOpacity
                style={sr.row}
                onPress={() =>
                  openPicker(
                    "Улс сонгох",
                    COUNTRIES,
                    info.country || "",
                    (v) => {
                      saveUser("country", v);
                      saveUser("province", "");
                    },
                  )
                }
                activeOpacity={0.7}
              >
                <Text style={sr.lbl}>Улс</Text>
                <View style={sr.right}>
                  <Text style={[sr.val, !info.country && sr.placeholder]}>
                    {info.country || "Сонгох"}
                  </Text>
                  <Text style={sr.arr}>›</Text>
                </View>
              </TouchableOpacity>
              {info.country && provinces.length > 1 && (
                <>
                  <View style={sr.div} />
                  <TouchableOpacity
                    style={sr.row}
                    onPress={() =>
                      openPicker(
                        "Аймаг / Муж",
                        provinces,
                        info.province || "",
                        (v) => saveUser("province", v),
                      )
                    }
                    activeOpacity={0.7}
                  >
                    <Text style={sr.lbl}>Аймаг / Муж</Text>
                    <View style={sr.right}>
                      <Text style={[sr.val, !info.province && sr.placeholder]}>
                        {info.province || "Сонгох"}
                      </Text>
                      <Text style={sr.arr}>›</Text>
                    </View>
                  </TouchableOpacity>
                </>
              )}
              <View style={sr.div} />
              {/* Байршил */}
              <TouchableOpacity
                style={[sr.row, sr.last]}
                onPress={() =>
                  openText(
                    "location",
                    "Хот / Байршил",
                    "Хот, дүүрэг",
                    info.location || "",
                  )
                }
                activeOpacity={0.7}
              >
                <Text style={sr.lbl}>Хот / Байршил</Text>
                <View style={sr.right}>
                  <Text style={[sr.val, !info.location && sr.placeholder]}>
                    {info.location || "Оруулах"}
                  </Text>
                  <Text style={sr.arr}>›</Text>
                </View>
              </TouchableOpacity>
              <View style={{ height: 10 }} />
              {/* Нууц үг */}
              <TouchableOpacity
                style={[sr.row, { borderRadius: 12 }]}
                onPress={() =>
                  openText(
                    "password",
                    "Шинэ нууц үг",
                    "Шинэ нууц үг (8+)",
                    "",
                    true,
                  )
                }
                activeOpacity={0.7}
              >
                <Text style={sr.lbl}>Нууц үг өөрчлөх</Text>
                <Text style={sr.arr}>›</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={s.noInfo}>Мэдээлэл олдсонгүй</Text>
          )}
        </Section>

        {/* ── 2. Өндөр, жин (хувийн мэдээлэлд) ── */}
        <Section title="📏 Биеийн үзүүлэлт">
          <SelectRow
            label="Өндөр"
            first
            value={pp?.height_cm ? `${pp.height_cm} см` : undefined}
            onPress={() =>
              openPicker(
                "Өндөр сонгох",
                HEIGHTS,
                pp?.height_cm ? `${pp.height_cm} см` : "",
                (v) => savePP("height_cm", numVal(v)),
              )
            }
          />
          <SelectRow
            label="Жин"
            last
            value={pp?.weight_kg ? `${pp.weight_kg} кг` : undefined}
            onPress={() =>
              openPicker(
                "Жин сонгох",
                WEIGHTS,
                pp?.weight_kg ? `${pp.weight_kg} кг` : "",
                (v) => savePP("weight_kg", numVal(v)),
              )
            }
          />
        </Section>

        {/* ── 3. Мөчлөгийн мэдээлэл ── */}
        <Section title="🗓 Мөчлөгийн мэдээлэл">
          <View style={s.cycleHint}>
            <Text style={s.cycleHintTxt}>
              Дараах мэдээллийг тохируулснаар таны хуанли үнэн зөв ажиллана
            </Text>
          </View>
          <SelectRow
            label="Мөчлөгийн зай"
            first
            value={pp?.cycle_days ? `${pp.cycle_days} өдөр` : undefined}
            onPress={() =>
              openPicker(
                "Мөчлөгийн зай",
                CYCLE_DAYS,
                pp?.cycle_days ? `${pp.cycle_days} өдөр` : "",
                (v) => savePP("cycle_days", numVal(v)),
              )
            }
          />
          <SelectRow
            label="Үргэлжлэх хугацаа"
            value={pp?.last_duration ? `${pp.last_duration} өдөр` : undefined}
            onPress={() =>
              openPicker(
                "Үргэлжлэх хугацаа",
                DURATION_DAYS,
                pp?.last_duration ? `${pp.last_duration} өдөр` : "",
                (v) => savePP("last_duration", numVal(v)),
              )
            }
          />
          {/* Сар + өдөр хажуу хажуугаар */}
          <View style={s.rowPair}>
            <TouchableOpacity
              style={s.halfSelect}
              onPress={() =>
                openPicker(
                  "Сүүлийн эхэлсэн сар",
                  MONTHS,
                  pp?.last_start_month ? `${pp.last_start_month}-р сар` : "",
                  (v) => savePP("last_start_month", numVal(v)),
                )
              }
              activeOpacity={0.7}
            >
              <Text style={s.halfLbl}>Сүүлийн сар</Text>
              <Text
                style={[s.halfVal, !pp?.last_start_month && s.halfPlaceholder]}
              >
                {pp?.last_start_month
                  ? `${pp.last_start_month}-р сар`
                  : "Сонгох"}
              </Text>
              <Text style={s.halfArr}>›</Text>
            </TouchableOpacity>
            <View style={s.halfDivider} />
            <TouchableOpacity
              style={s.halfSelect}
              onPress={() =>
                openPicker(
                  "Сүүлийн эхэлсэн өдөр",
                  DAYS_LIST,
                  pp?.last_start_day ? `${pp.last_start_day}` : "",
                  (v) => savePP("last_start_day", numVal(v)),
                )
              }
              activeOpacity={0.7}
            >
              <Text style={s.halfLbl}>Өдөр</Text>
              <Text
                style={[s.halfVal, !pp?.last_start_day && s.halfPlaceholder]}
              >
                {pp?.last_start_day
                  ? `${pp.last_start_day}-ний өдөр`
                  : "Сонгох"}
              </Text>
              <Text style={s.halfArr}>›</Text>
            </TouchableOpacity>
          </View>
        </Section>

        {/* ── 4. Theme ── */}
        <Section title="🎨 Дэлгэцийн загвар">
          <View style={s.themeGrid}>
            {(Object.keys(THEMES) as ThemeId[]).map((id) => (
              <ThemeCard
                key={id}
                id={id}
                selected={theme.id === id}
                onPress={() => setTheme(id)}
              />
            ))}
          </View>
        </Section>

        {/* ── 5. Mascot ── */}
        <Section title="🐾 Найз сонгох">
          <View style={s.mascotRow}>
            {(Object.keys(MASCOTS) as MascotId[]).map((id) => {
              const sel = mascot === id;
              return (
                <TouchableOpacity
                  key={id}
                  style={[s.mascotCard, sel && s.mascotSel]}
                  onPress={() => setMascot(id)}
                  activeOpacity={0.8}
                >
                  <Text style={s.mascotEmoji}>{MASCOTS[id].emoji}</Text>
                  <Text style={[s.mascotLbl, sel && { color: "#4CAF50" }]}>
                    {MASCOTS[id].label}
                  </Text>
                  {sel && (
                    <View style={s.mCheck}>
                      <Text style={s.mCheckTxt}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </Section>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ScrollPicker */}
      <ScrollPicker
        vis={picker.vis}
        title={picker.title}
        items={picker.items}
        selected={picker.selected}
        onClose={closePicker}
        onSelect={(v: any) => {
          picker.onSelect(v);
          closePicker();
        }}
      />

      {/* Text modal */}
      <TextModal
        vis={textModal.vis}
        title={textModal.title}
        placeholder={textModal.placeholder}
        value={textModal.value}
        secure={textModal.secure}
        onClose={closeText}
        onSave={saveText}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 64, paddingBottom: 48 },
  pageTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "black",
    marginBottom: 24,
  },
  section: { marginBottom: 16 },
  secTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "black",
    marginBottom: 8,
    marginLeft: 4,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  sectionInner: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 18,
    overflow: "hidden",
  },
  noInfo: {
    color: "black",
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 12,
  },
  cycleHint: {
    backgroundColor: "#FFF5F8",
    padding: 12,
    margin: 12,
    borderRadius: 12,
    marginBottom: 0,
  },
  cycleHintTxt: {
    fontSize: 12,
    color: "#EC407A",
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 18,
  },
  // Row pair (сар + өдөр)
  rowPair: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  halfSelect: { flex: 1, padding: 14 },
  halfDivider: { width: 1, backgroundColor: "#F0F0F0" },
  halfLbl: { fontSize: 12, fontWeight: "600", color: "#999", marginBottom: 4 },
  halfVal: { fontSize: 15, fontWeight: "700", color: "#333" },
  halfPlaceholder: { color: "#C0C0C0", fontWeight: "500" },
  halfArr: {
    fontSize: 18,
    color: "#CCC",
    position: "absolute",
    right: 10,
    top: 14,
  },
  // Theme grid
  themeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, padding: 4 },
  // Mascot
  mascotRow: { flexDirection: "row", gap: 12, padding: 4 },
  mascotCard: {
    flex: 1,
    paddingVertical: 18,
    backgroundColor: "#F8F8F8",
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 2.5,
    borderColor: "transparent",
  },
  mascotSel: { borderColor: "#4CAF50", backgroundColor: "#F0FFF4" },
  mascotEmoji: { fontSize: 38, marginBottom: 6 },
  mascotLbl: { fontSize: 12, fontWeight: "700", color: "#888" },
  mCheck: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
  },
  mCheckTxt: { color: "white", fontSize: 11, fontWeight: "900" },
});
