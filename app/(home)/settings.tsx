/**
 * app/(home)/settings.tsx
 * Sections: Оки-ийн тухай / Гэрээт нөхцөл / Нууцлалын журам / Тохиргоо
 * Buttons: Гарах / Бүртгэл устгах / Бидэнтэй холбоо барих (Telegram bot)
 *
 * Telegram bot тохиргоо:
 *   .env файлд оруулна:
 *   EXPO_PUBLIC_TG_BOT_TOKEN=xxxxxxx:xxxxxx
 *   EXPO_PUBLIC_TG_CHAT_ID=-100xxxxxxxxxx
 */
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { getDb } from "../../lib/db";

const { width } = Dimensions.get("window");

// ── Telegram config (env-с уншина) ──────────────────────────────────────────
const TG_TOKEN = process.env.EXPO_PUBLIC_TG_BOT_TOKEN ?? "";
const TG_CHAT_ID = process.env.EXPO_PUBLIC_TG_CHAT_ID ?? "";
const APP_LINK = "https://apps.apple.com/app/oki"; // ← өөрийн link

// ── Статик текстүүд ──────────────────────────────────────────────────────────
const ABOUT_TEXT = `Оки нь гар утасны аппликейшн бөгөөд сарын тэмдэг болон охидод амьдралаа хянан зохицуулахад тусалдаг. Сарын тэмдгээ хянаснаар өөртөө илүү итгэлтэй болж, оку бүх охидын мэдэх ёстой зүйлийн талаар мэдээллийг олж авна. аа

Оки гэж юу вэ?

Оки нь сарын тэмдгийг хянах зорилгоор охидод зориулсан, охидын зохион бүтээсэн аппликейшн юм. Энэ нь сарын тэмдгээс шалтгаалан ичих зовох болон таагүй мэдрэмжийг үгүй болгох хөгжилтэй бөгөөд эерэг аппликейшн юм!

Яагаад НҮБ-ын Хүүхдийн Сан Оки-г бүтээсэн бэ?

hello Дэлхийд хамгийн бага яригддаг зүйлийн нэг болох сарын тэмдгийн талаарх ойлголтыг өөрчилж, охидын боловсрол, эрүүл мэндэд дэмжлэг үзүүлэх үйл ажиллагааныхаа хэсэг болгож, Оки-г НҮБ- ын Хүүхдийн Сан бий болгож, зохион бүтээсэн.

Бүх эмэгтэйчүүд, охидуудад сарын тэмдэг ирдэг. Энэ бол энгийн бөгөөд зүй ёсны зүйл. Гэтэл үүнээс болж охидыг шоолж дооглох тохиолдол бий. Нилээдгүй тохиолдолд охидууд, бүх юм өөрчлөгдөж буй амьдралынх нь чухал үед тэдний биед ямар өөрчлөлт орж байгаа талаар огт мэдээлэлгүй байдаг.

Тэдэнд тохирсон, чанартай бөгөөд үнэн зөв цахим мэдээллийг олж авахад хэцүү. Цахим ертөнцөд буруу мэдээллүүд маш их байдаг. Энэ бүгдээс болоод ямар ч хэрэггүй бухимдлын шалтгаан нь сарын тэмдэг болдог.

НҮБ-ын Хүүхдийн Сан хэрхэн Оки-г бүтээсэн бэ?

Бид Монгол, Индонезийн 400 гаруй охидтой сарын тэмдгийн талаар, тэдний эргэлзээ, айдас, итгэл найдвар, тэдний амьдралын талаар ярилцаж, Оки-г хамтран бүтээхэд хамтран ажиллаж олон сарыг өнгөрөөсөн! Түүнчлэн боловсролын болон эрүүл мэндийн салбарын мэргэжилтнүүдтэй хамтран ажиллаж, НҮБ-ын Хүүхдийн Сангийн ёс зүйн хэм хэмжээнд нийцсэн байдлаар эрүүл мэндийн хэрэгцээ шаардлагыг бүрэн хангах байдлаар бүтээсэн.

Оки хэрхэн ажилладаг вэ?

Оки сарын тэмдгийн талаар, эрүүл мэнд, сэтгэл санааны байдлын мэдээллийг оруулж, үүнд тулгуурлан дараагийн сарын тэмдэг, овуляци буюу өндгөн эс боловсорч гадагшлах цаг хугацааг урьдчилан тогтооход танд тусална. Энд мөн хуанли байх бөгөөд, өдрийн тэмдэглэлийн үүргийг гүйцэтгэж, зөвлөгөө өгч байдаг. Оки нь сонирхолтой тоглоом болон сонжоогоор дамжуулан санаа өгч, урамшуулан зоригжуулах үүрэгтэй!

Оки юугаараа ялгаатай вэ?

Оки нь сарын тэмдгийн мөчлөгийг хянадаг бусад аппликейшнээс ялгаатай, учир нь зөвхөн охидод зориулагдсан юм. Оки нь бизнес биш бөгөөд, бүгдийг тэгш хамрах, шүүмжлэхгүй байх зарчимд үндэслэн, охидод зориулсан мэдээллийг нууцлалын өндөр хамгаалалттай байдлаар өгөхөд зориулагдсан. 
Оки-г олонд нээлттэй боловсруулсан ба нийгмийн эрүүл мэндийн цахим нөөцийг бүрдүүлэх явцыг бусад хүмүүс харж хяналт тавихад нээлттэй байсан. Иймээс, энэ нь илүү олон хүнд өгөөжтэй байсан бөгөөд, цахим мэдээллийг зөвхөн бизнес биш, нийтийн сайн сайханд зориулан ашиглах арга зам бий гэдгийг харуулсан юм.`;

const TERMS_TEXT = `Гэрээт нөхцлүүд

1. Энэхүү апп нь эрүүл мэндийн мэргэжлийн зөвлөгөөг орлохгүй.
2. Таны оруулсан бүх мэдээлэл зөвхөн таны төхөөрөмжид хадгалагдана.
3. Аппыг буруугаар ашиглах, хакердах оролдлогыг хориглоно.
4. Бид аппын функцийг өөрчлөх, шинэчлэх эрхтэй.`;

const PRIVACY_TEXT = `Нууцлалын журам

✓ Бид таны хувийн мэдээллийг гуравдагч талд дамжуулдаггүй.
✓ Бүх өгөгдөл зөвхөн таны утасны SQLite database-д хадгалагдана.
✓ Интернет холболт шаардлагагүй — апп бүрэн офлайн ажилладаг.
✓ Та бүртгэлээ устгавал бүх мэдээлэл бүрмөсөн устана.`;

const CONTACT_ISSUES = [
  "Техникийн алдаа",
  "Санал, хүсэлт",
  "Нууцлалын асуудал",
  "Дансны асуудал",
  "Бусад",
];

// ── UI components ─────────────────────────────────────────────────────────────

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
      {children}
    </View>
  );
}

function InfoRow({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      style={s.infoRow}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <Text style={s.infoIcon}>{icon}</Text>
      <Text style={s.infoLbl}>{label}</Text>
      {onPress && <Text style={s.infoArr}>›</Text>}
    </TouchableOpacity>
  );
}

// Текст харуулах modal
function TextModal({
  vis,
  title,
  text,
  onClose,
}: {
  vis: boolean;
  title: string;
  text: string;
  onClose: () => void;
}) {
  return (
    <Modal visible={vis} transparent animationType="slide">
      <View style={tm.ov}>
        <View style={tm.sheet}>
          <View style={tm.header}>
            <Text style={tm.title}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={tm.close}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={tm.scroll} showsVerticalScrollIndicator={false}>
            <Text style={tm.body}>{text}</Text>
            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
const tm = StyleSheet.create({
  ov: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "white",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: "80%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: "900", color: "#333" },
  close: { fontSize: 20, color: "#999" },
  scroll: {},
  body: { fontSize: 14, color: "#555", lineHeight: 24 },
});

// Confirm modal (бүртгэл устгах)
function ConfirmModal({
  vis,
  onCancel,
  onConfirm,
  loading,
}: {
  vis: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  loading: boolean;
}) {
  return (
    <Modal visible={vis} transparent animationType="fade">
      <View style={cm.ov}>
        <View style={cm.card}>
          <Text style={cm.title}> Бүртгэл устгах</Text>
          <Text style={cm.body}>
            {
              "Таны бүх өгөгдөл, тэмдэглэл устана.\nЭнэ үйлдлийг буцааж болохгүй.\n\nУстгахдаа итгэлтэй байна уу?"
            }
          </Text>
          <View style={cm.btns}>
            <TouchableOpacity
              style={cm.cancel}
              onPress={onCancel}
              disabled={loading}
            >
              <Text style={cm.cancelTxt}>Болих</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={cm.del}
              onPress={onConfirm}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={cm.delTxt}>Устгах</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const cm = StyleSheet.create({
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
    color: "#E53935",
    marginBottom: 12,
    textAlign: "center",
  },
  body: {
    fontSize: 14,
    color: "#666",
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 20,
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
  del: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "#E53935",
    alignItems: "center",
  },
  delTxt: { fontSize: 15, fontWeight: "700", color: "white" },
});

// Холбоо барих modal
function ContactModal({ vis, onClose }: { vis: boolean; onClose: () => void }) {
  const [issue, setIssue] = useState("");
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const send = async () => {
    if (!issue) {
      Alert.alert("", "Асуудлын төрөл сонгоно уу");
      return;
    }
    if (!msg.trim()) {
      Alert.alert("", "Мессеж бичнэ үү");
      return;
    }
    setSending(true);
    try {
      const text = `📱 *Оки Feedback*\n*Асуудал:* ${issue}\n*Мессеж:* ${msg}`;
      if (TG_TOKEN && TG_CHAT_ID) {
        const res = await fetch(
          `https://api.telegram.org/bot${TG_TOKEN}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: TG_CHAT_ID,
              text,
              parse_mode: "Markdown",
            }),
          },
        );
        const data = await res.json();
        if (!data.ok) throw new Error(data.description);
      } else {
        // Fallback: email
        Linking.openURL(
          `mailto:oki.app@gmail.com?subject=${encodeURIComponent(issue)}&body=${encodeURIComponent(msg)}`,
        );
      }
      setSent(true);
      setMsg("");
      setIssue("");
    } catch (e) {
      Alert.alert("Алдаа", "Мессеж илгээхэд алдаа гарлаа. Дахин оролдоно уу.");
    }
    setSending(false);
  };

  const handleClose = () => {
    setSent(false);
    onClose();
  };

  return (
    <Modal visible={vis} transparent animationType="slide">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={ct.ov}>
            <View style={ct.sheet}>
              <View style={ct.header}>
                <Text style={ct.title}>💬 Бидэнтэй холбоо барих</Text>
                <TouchableOpacity onPress={handleClose}>
                  <Text style={ct.close}>✕</Text>
                </TouchableOpacity>
              </View>

              {sent ? (
                <View style={ct.successWrap}>
                  <Text style={ct.successIcon}>✅</Text>
                  <Text style={ct.successTitle}>Амжилттай илгээгдлээ!</Text>
                  <Text style={ct.successSub}>
                    Таны мессежийг хүлээн авлаа. Удахгүй хариу өгнө.
                  </Text>
                  <TouchableOpacity style={ct.okBtn} onPress={handleClose}>
                    <Text style={ct.okTxt}>OK</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  <Text style={ct.label}>Асуудлын төрөл</Text>
                  <View style={ct.chips}>
                    {CONTACT_ISSUES.map((i) => (
                      <TouchableOpacity
                        key={i}
                        style={[ct.chip, issue === i && ct.chipSel]}
                        onPress={() => setIssue(i)}
                        activeOpacity={0.75}
                      >
                        <Text
                          style={[ct.chipTxt, issue === i && ct.chipTxtSel]}
                        >
                          {i}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={ct.label}>Мессеж</Text>
                  <TextInput
                    style={ct.input}
                    value={msg}
                    onChangeText={setMsg}
                    placeholder="Дэлгэрэнгүй бичнэ үү..."
                    placeholderTextColor="#AAA"
                    multiline
                    numberOfLines={5}
                    textAlignVertical="top"
                  />

                  <TouchableOpacity
                    style={ct.sendBtn}
                    onPress={send}
                    disabled={sending}
                    activeOpacity={0.85}
                  >
                    <LinearGradient
                      colors={["#EC407A", "#C2185B"]}
                      style={ct.sendGrad}
                    >
                      {sending ? (
                        <ActivityIndicator color="white" />
                      ) : (
                        <Text style={ct.sendTxt}>Илгээх</Text>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>

                  {/* Холбоо барих линк */}
                  <TouchableOpacity
                    style={ct.linkRow}
                    onPress={() => Linking.openURL("https://oki.app")}
                  >
                    <Text style={ct.linkTxt}>🌐 oki.app</Text>
                  </TouchableOpacity>
                  <View style={{ height: 40 }} />
                </ScrollView>
              )}
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const ct = StyleSheet.create({
  ov: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "white",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: "88%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { fontSize: 17, fontWeight: "900", color: "#333" },
  close: { fontSize: 20, color: "#999" },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#888",
    marginBottom: 8,
    marginTop: 4,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
    backgroundColor: "#F9F9F9",
  },
  chipSel: { borderColor: "#EC407A", backgroundColor: "#FFF0F5" },
  chipTxt: { fontSize: 13, fontWeight: "600", color: "#888" },
  chipTxtSel: { color: "#EC407A", fontWeight: "800" },
  input: {
    backgroundColor: "#F4F4F4",
    borderRadius: 16,
    padding: 14,
    fontSize: 14,
    color: "#333",
    minHeight: 120,
    marginBottom: 16,
  },
  sendBtn: { borderRadius: 16, overflow: "hidden" },
  sendGrad: { padding: 16, alignItems: "center" },
  sendTxt: { color: "white", fontSize: 16, fontWeight: "800" },
  linkRow: { alignItems: "center", marginTop: 16 },
  linkTxt: { fontSize: 14, color: "#EC407A", fontWeight: "700" },
  successWrap: { alignItems: "center", paddingVertical: 32, gap: 12 },
  successIcon: { fontSize: 56 },
  successTitle: { fontSize: 20, fontWeight: "900", color: "#333" },
  successSub: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    lineHeight: 22,
  },
  okBtn: {
    marginTop: 8,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: "#EC407A",
  },
  okTxt: { color: "white", fontSize: 16, fontWeight: "800" },
});

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function SettingsScreen() {
  const router = useRouter();
  const { theme, userId } = useTheme();

  const [lang, setLang] = useState<"mn" | "en">("mn");
  const [showAbout, setShowAbout] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // ── Бүртгэл устгах ──────────────────────────────────────────────────────────
  const handleDelete = async () => {
    const id = userId;
    if (!id) return;
    setDeleting(true);
    try {
      const db = await getDb();
      await db.runAsync("DELETE FROM user WHERE id=?", [id]);
      await db.runAsync("DELETE FROM period_logs");
      await db.runAsync("DELETE FROM period_profile WHERE user_id=?", [id]);
      setShowDelete(false);
      router.replace("/(auth)/login" as any);
    } catch {
      setDeleting(false);
      setShowDelete(false);
      Alert.alert("Алдаа", "Устгахад алдаа гарлаа.");
    }
  };

  // ── Түгээх ──────────────────────────────────────────────────────────────────
  const handleShare = async () => {
    try {
      await Share.share({
        message: `Оки — Сарын тэмдгийн апп\n${APP_LINK}`,
        url: APP_LINK,
        title: "Оки аппыг үзээрэй!",
      });
    } catch {}
  };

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
        <Text style={s.pageTitle}> Тохиргоо</Text>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              gap: 0,
              width: "100%",
              justifyContent: "center",
              paddingHorizontal: 0,
            }}
          >
            <Image
              source={require("../../assets/images/oky.png")}
              style={{
                width: "40%",
                aspectRatio: 1, // дөрвөлжин харьцаа
                maxWidth: 300,
                minWidth: 200,
              }}
              resizeMode="contain"
            />
            <Image
              source={require("../../assets/images/unicef.png")}
              style={{
                width: "40%",
                aspectRatio: 1,
                maxWidth: 300,
                minWidth: 200,
              }}
              resizeMode="contain"
            />
          </View>
        </View>
        {/* ── Оки-ийн тухай ── */}
        <Section title="🩸 Оки-ийн тухай">
          <View style={s.aboutIcons}></View>
          <Text style={s.aboutTeaser} numberOfLines={3}>
            {ABOUT_TEXT}
          </Text>
          <TouchableOpacity
            style={s.readMore}
            onPress={() => setShowAbout(true)}
          >
            <Text style={s.readMoreTxt}>Дэлгэрэнгүй унших ›</Text>
          </TouchableOpacity>
        </Section>

        {/* ── Гэрээт нөхцөл + Нууцлал ── */}
        <Section title="📋 Хуулийн баримт бичгүүд">
          <InfoRow
            icon=""
            label="Гэрээт нөхцлүүд"
            onPress={() => setShowTerms(true)}
          />
          <View style={s.div} />
          <InfoRow
            icon=""
            label="Нууцлалын журам"
            onPress={() => setShowPrivacy(true)}
          />
        </Section>

        {/* ── Тохиргоо ── */}
        <Section title="🛠 Тохиргоо">
          {/* Хэл */}
          <View style={s.langRow}>
            <Text style={s.langLbl}> Хэл / Language</Text>
            <View style={s.langBtns}>
              {(["mn", "en"] as const).map((l) => (
                <TouchableOpacity
                  key={l}
                  style={[s.langBtn, lang === l && s.langBtnSel]}
                  onPress={() => setLang(l)}
                >
                  <Text style={[s.langBtnTxt, lang === l && s.langBtnTxtSel]}>
                    {l === "mn" ? " Монгол" : " English"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={s.div} />
          {/* Заавар */}
          <InfoRow
            icon=""
            label="Оки-г хэрхэн ашиглах"
            onPress={() =>
              Alert.alert(
                "Заавар",
                "1. Бүртгэл үүсгэнэ\n2. Мөчлөгөө тохируулна\n3. Өдөр бүр тэмдэглэнэ\n4. Профайлаас статистик харна",
              )
            }
          />
          <View style={s.div} />
          {/* Түгээх */}
          <InfoRow icon="" label="Найздаа санал болгох" onPress={handleShare} />
        </Section>

        {/* ── 3 товч ── */}
        <View style={s.btnGroup}>
          {/* Гарах */}
          <TouchableOpacity
            style={s.btnOutline}
            activeOpacity={0.8}
            onPress={() =>
              Alert.alert("Гарах", "Аппаас гарахдаа итгэлтэй байна уу?", [
                { text: "Болих", style: "cancel" },
                {
                  text: "Гарах",
                  style: "destructive",
                  onPress: () => router.replace("/(auth)/login" as any),
                },
              ])
            }
          >
            <Text style={s.btnOutlineTxt}> Гарах</Text>
          </TouchableOpacity>

          {/* Бидэнтэй холбоо барих */}
          <TouchableOpacity
            style={s.btnPink}
            activeOpacity={0.85}
            onPress={() => setShowContact(true)}
          >
            <LinearGradient colors={["#F48FB1", "#EC407A"]} style={s.btnGrad}>
              <Text style={s.btnGradTxt}> Бидэнтэй холбоо барих</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Бүртгэл устгах */}
          <TouchableOpacity
            style={s.btnDanger}
            activeOpacity={0.8}
            onPress={() => setShowDelete(true)}
          >
            <Text style={s.btnDangerTxt}> Бүртгэл устгах</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Modals */}
      <TextModal
        vis={showAbout}
        title="🌸 Оки-ийн тухай"
        text={ABOUT_TEXT}
        onClose={() => setShowAbout(false)}
      />
      <TextModal
        vis={showTerms}
        title="📄 Гэрээт нөхцлүүд"
        text={TERMS_TEXT}
        onClose={() => setShowTerms(false)}
      />
      <TextModal
        vis={showPrivacy}
        title="🔒 Нууцлалын журам"
        text={PRIVACY_TEXT}
        onClose={() => setShowPrivacy(false)}
      />
      <ContactModal vis={showContact} onClose={() => setShowContact(false)} />
      <ConfirmModal
        vis={showDelete}
        loading={deleting}
        onCancel={() => setShowDelete(false)}
        onConfirm={handleDelete}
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
  section: {
    backgroundColor: "rgba(255,255,255,0.88)",
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
  },
  secTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "black",
    marginBottom: 14,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // About
  aboutIcons: { flexDirection: "row", gap: 12, marginBottom: 12 },
  aboutIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFF0F5",
    justifyContent: "center",
    alignItems: "center",
  },
  aboutIconEmoji: { fontSize: 24 },
  aboutTeaser: {
    fontSize: 14,
    color: "black",
    lineHeight: 22,
    marginBottom: 8,
  },
  readMore: { alignSelf: "flex-start" },
  readMoreTxt: { fontSize: 14, color: "#EC407A", fontWeight: "700" },

  // Info row
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    gap: 10,
  },
  infoIcon: { fontSize: 18 },
  infoLbl: { flex: 1, fontSize: 15, fontWeight: "600", color: "#333" },
  infoArr: { fontSize: 20, color: "#CCC" },
  div: { height: 1, backgroundColor: "#F0F0F0" },

  // Language
  langRow: { paddingVertical: 10 },
  langLbl: { fontSize: 15, fontWeight: "600", color: "#333", marginBottom: 10 },
  langBtns: { flexDirection: "row", gap: 10 },
  langBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
  },
  langBtnSel: { borderColor: "#EC407A", backgroundColor: "#FFF0F5" },
  langBtnTxt: { fontSize: 13, fontWeight: "700", color: "#888" },
  langBtnTxtSel: { color: "#EC407A" },

  // Buttons
  btnGroup: { gap: 12, marginTop: 4 },
  btnOutline: {
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#DDD",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.8)",
  },
  btnOutlineTxt: { fontSize: 16, fontWeight: "700", color: "#555" },
  btnPink: { borderRadius: 16, overflow: "hidden" },
  btnGrad: { paddingVertical: 16, alignItems: "center" },
  btnGradTxt: { fontSize: 16, fontWeight: "800", color: "white" },
  btnDanger: {
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#FFCDD2",
    alignItems: "center",
    backgroundColor: "rgba(255,235,235,0.8)",
  },
  btnDangerTxt: { fontSize: 16, fontWeight: "700", color: "#E53935" },
});
