/**
 * app/(auth)/setup.tsx
 * 5 алхамт setup — бүртгэл + onboarding дараа нэг удаа.
 * Засварууд:
 *  - Буцах товч: View wrapper дотор position:absolute → үргэлж харагдана
 *  - Validation: input хоосон үед баталгаажуулахгүй
 *  - Бүх no_msg screen буцах товчтой
 */
import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Dimensions, TextInput, KeyboardAvoidingView,
  Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTheme, MASCOTS } from '../../context/ThemeContext';
import { getDb } from '../../lib/db';

const { width, height } = Dimensions.get('window');
const TILES = Array.from({ length: 80 }, (_, i) => i);

// ── Screen type ───────────────────────────────────────────────────────────────
type Screen =
  | 'height_weight'
  | 'q1_had_period'
  | 'q1_no_msg'
  | 'q2_last_date_ask'
  | 'q2_last_date_input'
  | 'q2_no_msg'
  | 'q3_duration_ask'
  | 'q3_duration_input'
  | 'q3_no_msg'
  | 'q4_cycle_ask'
  | 'q4_cycle_input'
  | 'q4_no_msg'
  | 'done_msg';

// Буцах map — бүх screen-д буцах зам байна
const BACK_MAP: Partial<Record<Screen, Screen>> = {
  q1_had_period:      'height_weight',
  q1_no_msg:          'q1_had_period',
  q2_last_date_ask:   'q1_had_period',
  q2_last_date_input: 'q2_last_date_ask',
  q2_no_msg:          'q2_last_date_ask',
  q3_duration_ask:    'q2_last_date_input',
  q3_duration_input:  'q3_duration_ask',
  q3_no_msg:          'q3_duration_ask',
  q4_cycle_ask:       'q3_duration_input',
  q4_cycle_input:     'q4_cycle_ask',
  q4_no_msg:          'q4_cycle_ask',
};

const DOT_MAP: Partial<Record<Screen, number>> = {
  height_weight: 0,
  q1_had_period: 1, q1_no_msg: 1,
  q2_last_date_ask: 2, q2_last_date_input: 2, q2_no_msg: 2,
  q3_duration_ask: 3, q3_duration_input: 3, q3_no_msg: 3,
  q4_cycle_ask: 4, q4_cycle_input: 4, q4_no_msg: 4,
  done_msg: 4,
};

const SUBTITLE = 'Чиний талаар илүү ихийг мэдэцгээе! Энэ мэдээллүүд зөвхөн бидний дунд л үлдэх болно! Хэрэв хариулмааргүй байвал алгасч болно.';

// ── Shared components ─────────────────────────────────────────────────────────
function Bg() {
  return (
    <>
      <LinearGradient colors={['#7DD8F0', '#5BC8E8']} style={StyleSheet.absoluteFill} />
      <View style={[st.mosaic, { pointerEvents: 'none' } as any]}>
        {TILES.map(i => (
          <View key={i} style={[st.tile, { opacity: (i % 4) * 0.1 + 0.1 }]} />
        ))}
      </View>
    </>
  );
}

function Dots({ total, current }: { total: number; current: number }) {
  return (
    <View style={st.dots}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={[st.dot, i === current && st.dotActive]} />
      ))}
    </View>
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function SetupScreen() {
  const router = useRouter();
  const { userId, mascot } = useTheme();
  const me = MASCOTS[mascot]?.emoji ?? '🐼';

  const [screen,     setScreen]    = useState<Screen>('height_weight');
  const [loading,    setLoading]   = useState(false);
  const [height_val, setHeightVal] = useState('');
  const [weight_val, setWeightVal] = useState('');
  const [lastMonth,  setLastMonth] = useState('');
  const [lastDay,    setLastDay]   = useState('');
  const [duration,   setDuration]  = useState('');
  const [cycleDays,  setCycleDays] = useState('');

  // ── Navigation ───────────────────────────────────────────────────────────────
  const goBack = () => {
    const prev = BACK_MAP[screen];
    if (prev) setScreen(prev);
    else router.back();
  };

  const goHome = () => router.replace('/(home)' as any);

  // ── Save to DB then go home ───────────────────────────────────────────────────
  const saveAndGoHome = async (overrides?: Record<string, any>) => {
    setLoading(true);
    try {
      const db = await getDb();
      const p = {
        user_id:          userId ?? '',
        height_cm:        parseFloat(height_val) || null,
        weight_kg:        parseFloat(weight_val) || null,
        last_start_month: parseInt(lastMonth)    || null,
        last_start_day:   parseInt(lastDay)      || null,
        last_duration:    parseInt(duration)     || null,
        cycle_days:       parseInt(cycleDays)    || null,
        setup_done:       1,
        ...overrides,
      };
      await db.runAsync(
        `INSERT OR REPLACE INTO period_profile
          (user_id, height_cm, weight_kg, last_start_month, last_start_day,
           last_duration, cycle_days, setup_done)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.user_id, p.height_cm, p.weight_kg,
         p.last_start_month, p.last_start_day,
         p.last_duration, p.cycle_days, p.setup_done]
      );
    } catch (e) { console.warn('setup save', e); }
    setLoading(false);
    goHome();
  };

  // ── Validation helpers ────────────────────────────────────────────────────────
  const requireNumber = (val: string, label: string, min = 1, max = 999) => {
    const n = parseInt(val);
    if (!val.trim() || isNaN(n)) {
      Alert.alert('Анхааруулга', `${label}-г оруулна уу.`);
      return false;
    }
    if (n < min || n > max) {
      Alert.alert('Анхааруулга', `${label} ${min}–${max} хооронд байх ёстой.`);
      return false;
    }
    return true;
  };

  const requireMonthDay = () => {
    const m = parseInt(lastMonth), d = parseInt(lastDay);
    if (!lastMonth.trim() || isNaN(m) || m < 1 || m > 12) {
      Alert.alert('Анхааруулга', 'Зөв сар оруулна уу (1–12).');
      return false;
    }
    if (!lastDay.trim() || isNaN(d) || d < 1 || d > 31) {
      Alert.alert('Анхааруулга', 'Зөв өдөр оруулна уу (1–31).');
      return false;
    }
    return true;
  };

  const dotIdx = DOT_MAP[screen] ?? 0;

  return (
    // Гадна View — абсолют буцах товч зөв ажиллахын тулд
    <View style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Bg />

        {/* ── Буцах товч — үргэлж дээр байна ── */}
        <TouchableOpacity style={st.backBtn} onPress={goBack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={st.backTxt}>{'‹ Буцах'}</Text>
        </TouchableOpacity>

        <ScrollView
          contentContainerStyle={st.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* ── Step 0: Өндөр & жин ── */}
          {screen === 'height_weight' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.question}>{'Өндөр болон жингээ оруулна уу'}</Text>
              <View style={st.hwRow}>
                <View style={st.hwField}>
                  <Text style={st.hwLabel}>{'Өндөр (см)'}</Text>
                  <View style={st.numRow}>
                    <TextInput
                      style={st.numInput}
                      value={height_val}
                      onChangeText={setHeightVal}
                      keyboardType="numeric"
                      placeholder="160"
                      placeholderTextColor="#CCC"
                      maxLength={3}
                    />
                    <Text style={st.unit}>{'см'}</Text>
                  </View>
                </View>
                <View style={st.hwField}>
                  <Text style={st.hwLabel}>{'Жин (кг)'}</Text>
                  <View style={st.numRow}>
                    <TextInput
                      style={st.numInput}
                      value={weight_val}
                      onChangeText={setWeightVal}
                      keyboardType="numeric"
                      placeholder="55"
                      placeholderTextColor="#CCC"
                      maxLength={3}
                    />
                    <Text style={st.unit}>{'кг'}</Text>
                  </View>
                </View>
              </View>
              <View style={st.divider} />
              <TouchableOpacity style={st.confirmBtn} onPress={() => {
                if (!requireNumber(height_val, 'Өндөр', 50, 250)) return;
                if (!requireNumber(weight_val, 'Жин', 10, 300)) return;
                setScreen('q1_had_period');
              }}>
                <Text style={st.confirmTxt}>{'Баталгаажуулах'}</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Q1: Анхны сарын тэмдэг ирсэн үү? ── */}
          {screen === 'q1_had_period' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.question}>{'Анхны сарын тэмдэг нь ирсэн үү?'}</Text>
              <Text style={st.subtitle}>{SUBTITLE}</Text>
              <View style={st.divider} />
              <View style={st.btnRow}>
                <TouchableOpacity style={st.halfBtn} onPress={() => setScreen('q1_no_msg')}>
                  <Text style={st.halfBtnTxt}>{'Үгүй'}</Text>
                </TouchableOpacity>
                <View style={st.btnSep} />
                <TouchableOpacity style={st.halfBtn} onPress={() => setScreen('q2_last_date_ask')}>
                  <Text style={st.halfBtnTxt}>{'Тийм'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          {screen === 'q1_no_msg' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.msgText}>{'Заа ойлголоо 😊 Тэгсэн ч апп-аагаа хамт байгаарай! Анхны сарын тэмдгийг хамтдаа тэмдэглэцгээе!'}</Text>
              <View style={st.divider} />
              <TouchableOpacity style={st.confirmBtn} onPress={() => saveAndGoHome()}>
                <Text style={st.confirmTxt}>{'Баталгаажуулах'}</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Q2: Сүүлд хэзээ ирснийг санаж байна уу? ── */}
          {screen === 'q2_last_date_ask' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.question}>{'Хамгийн сүүлийн сарын тэмдэг чинь хэзээ эхэлснийг санаж байна уу?'}</Text>
              <Text style={st.subtitle}>{SUBTITLE}</Text>
              <View style={st.divider} />
              <View style={st.btnRow}>
                <TouchableOpacity style={st.halfBtn} onPress={() => setScreen('q2_no_msg')}>
                  <Text style={st.halfBtnTxt}>{'Санахгүй байна'}</Text>
                </TouchableOpacity>
                <View style={st.btnSep} />
                <TouchableOpacity style={st.halfBtn} onPress={() => setScreen('q2_last_date_input')}>
                  <Text style={st.halfBtnTxt}>{'Санаж байна'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          {screen === 'q2_last_date_input' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.question}>{'Хамгийн сүүлийн сарын тэмдэг чинь хэзээ эхэлсэн бэ?'}</Text>
              <View style={st.dateRow}>
                <View style={st.dateField}>
                  <Text style={st.hwLabel}>{'Сар'}</Text>
                  <TextInput
                    style={st.dateInput}
                    value={lastMonth}
                    onChangeText={setLastMonth}
                    keyboardType="numeric"
                    placeholder="1–12"
                    placeholderTextColor="#CCC"
                    maxLength={2}
                  />
                </View>
                <Text style={st.dateSep}>{'/'}</Text>
                <View style={st.dateField}>
                  <Text style={st.hwLabel}>{'Өдөр'}</Text>
                  <TextInput
                    style={st.dateInput}
                    value={lastDay}
                    onChangeText={setLastDay}
                    keyboardType="numeric"
                    placeholder="1–31"
                    placeholderTextColor="#CCC"
                    maxLength={2}
                  />
                </View>
              </View>
              <View style={st.divider} />
              <TouchableOpacity style={st.confirmBtn} onPress={() => {
                if (!requireMonthDay()) return;
                setScreen('q3_duration_ask');
              }}>
                <Text style={st.confirmTxt}>{'Баталгаажуулах'}</Text>
              </TouchableOpacity>
            </View>
          )}
          {screen === 'q2_no_msg' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.msgText}>{'Заа, дараагийн сарын тэмдгээ над дээр тэмдэглээрэй! Хамтдаа бүртгэл хийцгээе 🌸'}</Text>
              <View style={st.divider} />
              <TouchableOpacity style={st.confirmBtn} onPress={() => saveAndGoHome()}>
                <Text style={st.confirmTxt}>{'Баталгаажуулах'}</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Q3: Хэдэн хоног үргэлжилснийг санаж байна уу? ── */}
          {screen === 'q3_duration_ask' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.question}>{'Сүүлийн сарын тэмдэг хэдэн хоног үргэлжилснийг санаж байна уу?'}</Text>
              <Text style={st.subtitle}>{SUBTITLE}</Text>
              <View style={st.divider} />
              <View style={st.btnRow}>
                <TouchableOpacity style={st.halfBtn} onPress={() => setScreen('q3_no_msg')}>
                  <Text style={st.halfBtnTxt}>{'Санахгүй байна'}</Text>
                </TouchableOpacity>
                <View style={st.btnSep} />
                <TouchableOpacity style={st.halfBtn} onPress={() => setScreen('q3_duration_input')}>
                  <Text style={st.halfBtnTxt}>{'Санаж байна'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          {screen === 'q3_duration_input' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.question}>{'Хэдэн өдөр байсан бэ?'}</Text>
              <View style={st.numRow}>
                <TextInput
                  style={st.numInputLg}
                  value={duration}
                  onChangeText={setDuration}
                  keyboardType="numeric"
                  placeholder="5"
                  placeholderTextColor="#CCC"
                  maxLength={2}
                />
                <Text style={st.unit}>{'Өдөр'}</Text>
              </View>
              <View style={st.divider} />
              <TouchableOpacity style={st.confirmBtn} onPress={() => {
                if (!requireNumber(duration, 'Өдрийн тоо', 1, 14)) return;
                setScreen('q4_cycle_ask');
              }}>
                <Text style={st.confirmTxt}>{'Баталгаажуулах'}</Text>
              </TouchableOpacity>
            </View>
          )}
          {screen === 'q3_no_msg' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.msgText}>{'Зүгээрдээ, марталгүй намайг ашиглаж байгаарай! Тэмдэглэлүүдийг хамтдаа хийцгээе 💪'}</Text>
              <View style={st.divider} />
              <TouchableOpacity style={st.confirmBtn} onPress={() => saveAndGoHome()}>
                <Text style={st.confirmTxt}>{'Баталгаажуулах'}</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Q4: Хэдэн хоногийн зайтай ирдгийг мэдэх үү? ── */}
          {screen === 'q4_cycle_ask' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.question}>{'Сарын тэмдгүүд чинь хэдэн долоо хоногийн зайтай ирдгийг мэдэх үү?'}</Text>
              <Text style={st.subtitle}>{SUBTITLE}</Text>
              <View style={st.divider} />
              <View style={st.btnRow}>
                <TouchableOpacity style={st.halfBtn} onPress={() => setScreen('q4_no_msg')}>
                  <Text style={st.halfBtnTxt}>{'Санахгүй байна'}</Text>
                </TouchableOpacity>
                <View style={st.btnSep} />
                <TouchableOpacity style={st.halfBtn} onPress={() => setScreen('q4_cycle_input')}>
                  <Text style={st.halfBtnTxt}>{'Санаж байна'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          {screen === 'q4_cycle_input' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.question}>{'Хэдэн өдрийн зайтай ирдэг вэ?'}</Text>
              <View style={st.numRow}>
                <TextInput
                  style={st.numInputLg}
                  value={cycleDays}
                  onChangeText={setCycleDays}
                  keyboardType="numeric"
                  placeholder="28"
                  placeholderTextColor="#CCC"
                  maxLength={3}
                />
                <Text style={st.unit}>{'Өдөр'}</Text>
              </View>
              <View style={st.divider} />
              {loading
                ? <ActivityIndicator color="#EC407A" style={{ marginVertical: 16 }} />
                : <TouchableOpacity style={st.confirmBtn} onPress={() => {
                    if (!requireNumber(cycleDays, 'Өдрийн тоо', 14, 60)) return;
                    saveAndGoHome();
                  }}>
                    <Text style={st.confirmTxt}>{'Баталгаажуулах'}</Text>
                  </TouchableOpacity>
              }
            </View>
          )}
          {screen === 'q4_no_msg' && (
            <View style={st.card}>
              <Text style={st.mascot}>{me}</Text>
              <Text style={st.msgText}>{'Зүгээрдээ, марталгүй намайг ашиглаж байгаарай! Ихэнхдээ сарын тэмдэг 3-н долоо хоногийн зайтай ирдэг учраас ингэж тооцьё. Окиг ашиглаж эхлээд илүү зөвөөр тэмдэглээрэй! 🌸'}</Text>
              <View style={st.divider} />
              {loading
                ? <ActivityIndicator color="#EC407A" style={{ marginVertical: 16 }} />
                : <TouchableOpacity style={st.confirmBtn} onPress={() => saveAndGoHome({ cycle_days: 21 })}>
                    <Text style={st.confirmTxt}>{'Баталгаажуулах'}</Text>
                  </TouchableOpacity>
              }
            </View>
          )}

          <Dots total={5} current={dotIdx} />

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const st = StyleSheet.create({
  mosaic:      { position: 'absolute', bottom: 0, width, height: height * 0.55, flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden' },
  tile:        { width: 44, height: 44, borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', borderRadius: 4, margin: 1, backgroundColor: 'rgba(60,140,180,0.3)' },
  // ← Буцах товч: KeyboardAvoidingView болон ScrollView-ээс дээгүүр
  backBtn:     { position: 'absolute', top: 54, left: 20, zIndex: 99, paddingVertical: 6, paddingHorizontal: 2 },
  backTxt:     { color: 'white', fontSize: 17, fontWeight: '700' },
  scroll:      { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingTop: 90, paddingBottom: 48 },
  card:        { backgroundColor: 'white', borderRadius: 24, paddingTop: 28, overflow: 'hidden', elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 16 },
  mascot:      { fontSize: 56, textAlign: 'center', marginBottom: 12 },
  question:    { fontSize: 22, fontWeight: '900', color: '#FF8C00', textAlign: 'center', lineHeight: 32, paddingHorizontal: 24, marginBottom: 16 },
  subtitle:    { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 21, paddingHorizontal: 24, marginBottom: 20 },
  msgText:     { fontSize: 16, color: '#444', textAlign: 'center', lineHeight: 26, paddingHorizontal: 24, marginBottom: 24, fontWeight: '600' },
  divider:     { height: 1, backgroundColor: '#F0F0F0', marginTop: 8 },
  btnRow:      { flexDirection: 'row' },
  halfBtn:     { flex: 1, paddingVertical: 20, alignItems: 'center' },
  halfBtnTxt:  { fontSize: 16, fontWeight: '800', color: '#1A1A1A' },
  btnSep:      { width: 1, backgroundColor: '#F0F0F0', marginVertical: 8 },
  confirmBtn:  { paddingVertical: 20, alignItems: 'center' },
  confirmTxt:  { fontSize: 17, fontWeight: '800', color: '#1A1A1A' },
  hwRow:       { flexDirection: 'row', gap: 16, paddingHorizontal: 24, marginBottom: 16 },
  hwField:     { flex: 1 },
  hwLabel:     { fontSize: 13, fontWeight: '700', color: '#888', textAlign: 'center', marginBottom: 8 },
  numRow:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 24, paddingVertical: 12 },
  numInput:    { backgroundColor: '#F2F2F2', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, fontSize: 20, fontWeight: '700', color: '#333', textAlign: 'center', flex: 1 },
  numInputLg:  { backgroundColor: '#F2F2F2', borderRadius: 30, paddingHorizontal: 32, paddingVertical: 16, fontSize: 24, fontWeight: '700', color: '#333', textAlign: 'center', minWidth: 120 },
  unit:        { fontSize: 16, fontWeight: '600', color: '#888' },
  dateRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 24, paddingVertical: 12 },
  dateField:   { flex: 1, alignItems: 'center' },
  dateInput:   { backgroundColor: '#F2F2F2', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 14, fontSize: 22, fontWeight: '700', color: '#333', textAlign: 'center', width: '100%' },
  dateSep:     { fontSize: 24, fontWeight: '700', color: '#CCC', marginTop: 20 },
  dots:        { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 28, marginBottom: 8 },
  dot:         { width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.5)' },
  dotActive:   { backgroundColor: '#EC407A', width: 22, borderRadius: 5 },
});
