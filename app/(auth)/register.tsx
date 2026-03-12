import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Dimensions, KeyboardAvoidingView, Platform, ScrollView,
  ActivityIndicator, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';

const { width, height } = Dimensions.get('window');

const COUNTRIES = ['Монгол', 'Хятад', 'Орос', 'Солонгос', 'Япон', 'АНУ', 'Герман', 'Франц', 'Их Британи', 'Австрали', 'Канад', 'Бразил', 'Энэтхэг', 'Бусад'];
const MN_PROVINCES = ['Улаанбаатар', 'Архангай', 'Баян-Өлгий', 'Баянхонгор', 'Булган', 'Говь-Алтай', 'Говьсүмбэр', 'Дархан-Уул', 'Дорноговь', 'Дорнод', 'Дундговь', 'Завхан', 'Орхон', 'Өвөрхангай', 'Өмнөговь', 'Сүхбаатар', 'Сэлэнгэ', 'Төв', 'Увс', 'Ховд', 'Хөвсгөл', 'Хэнтий'];
const SECURITY_QUESTIONS = [
  'Хамгийн дуртай хоолны нэр юу вэ?',
  'Хамгийн анхны найзын чинь нэр хэн вэ?',
  'Дуртай амьтан чинь ямар амьтан бэ?',
  'Чи хаана төрсөн бэ?',
  'Дуртай хүүхэлдэйн киноны нэр чинь юу вэ?',
];

const TILES = Array.from({ length: 80 }, (_, i) => i);

// ── Step titles / subtitles ───────────────────────────────────────────────────
const TITLES = ['Бүртгүүлэх', 'Байршил', 'Төрсөн огноо', 'Нууц асуулт'];
const SUBS   = [
  'Нэр болон нууц үгээ оруулна уу',
  'Улс болон мужаа сонгоно уу',
  'Төрсөн өдрөө сонгоно уу',
  'Нууц асуулт сонгоно уу',
];

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const { loadPrefs, setUserId } = useTheme();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [nameError, setNameError] = useState('');
  const [pwError,   setPwError]   = useState('');
  const [showPw,    setShowPw]    = useState(false);
  const [showPw2,   setShowPw2]   = useState(false);

  const now = new Date();
  const [data, setData] = useState({
    name: '', gender: '', password: '', confirmPassword: '',
    country: 'Монгол', province: '', location: '',
    birthYear: now.getFullYear() - 20, birthMonth: 1, birthDay: 1,
    securityQuestion: SECURITY_QUESTIONS[0], securityAnswer: '',
  });

  const set = (key: string, val: any) => setData(d => ({ ...d, [key]: val }));

  // ── Step 0 validation ────────────────────────────────────────────────────────
  const validateStep0 = async () => {
    setNameError(''); setPwError('');
    if (!data.name.trim()) { setNameError('Нэр оруулна уу'); return false; }
    // Нэр давхардах эсэх — useAuth register дотор шалгагдана, урьдчилан шалгах
    const { getDb } = await import('../../lib/db');
    const db = await getDb();
    const existing = await db.getFirstAsync<{ id: string }>(
      'SELECT id FROM user WHERE name = ?', [data.name.trim()]
    );
    if (existing) { setNameError('Энэ нэр аль хэдийн бүртгэлтэй байна.'); return false; }
    if (data.password.length < 8) { setPwError('Нууц үг 8-аас дээш тэмдэгттэй байх ёстой'); return false; }
    if (data.password !== data.confirmPassword) { setPwError('Нууц үг таарахгүй байна'); return false; }
    return true;
  };

  // ── Final register ───────────────────────────────────────────────────────────
  const handleRegister = async () => {
    if (!data.securityAnswer.trim()) { setPwError('Хариулт оруулна уу'); return; }
    setLoading(true);
    const res = await register({
      name:             data.name,
      gender:           data.gender,
      password:         data.password,
      country:          data.country,
      province:         data.province,
      location:         data.location,
      birthYear:        data.birthYear,
      birthMonth:       data.birthMonth,
      birthDay:         data.birthDay,
      securityQuestion: data.securityQuestion,
      securityAnswer:   data.securityAnswer,
    });
    setLoading(false);
    if (res.success && res.userId) {
      setUserId(res.userId);
      await loadPrefs(res.userId);
      router.replace('/(auth)/onboarding' as any);
    } else if (res.success) {
      router.replace('/(auth)/onboarding' as any);
    } else {
      setPwError('Бүртгэлийн алдаа гарлаа');
    }
  };

  const goNext = async () => {
    if (step === 0) {
      setLoading(true);
      const ok = await validateStep0();
      setLoading(false);
      if (ok) setStep(1);
    } else if (step === 1) {
      if (!data.country) return;
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else {
      await handleRegister();
    }
  };

  const goBack = () => {
    if (step === 0) router.back();
    else setStep(s => s - 1);
  };

  const TOTAL = 4;
  const confirmLabel = step === 3 ? '✓ Бүртгүүлэх' : 'Үргэлжлүүлэх';

  return (
    <View style={s.container}>
      <LinearGradient colors={['#7DD8F0', '#5BC8E8']} style={StyleSheet.absoluteFill} />
      {/* Mosaic bg */}
      <View style={[s.mosaic, { pointerEvents: 'none' } as any]}>
        {TILES.map((i) => (
          <View key={i} style={[s.tile, { opacity: (i % 4) * 0.1 + 0.1 }]} />
        ))}
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={s.card}>

            {/* Header */}
            <LinearGradient colors={['#F06292', '#EC407A']} style={s.header}>
              {step > 0 && (
                <TouchableOpacity style={s.backBtn} onPress={goBack}>
                  <Text style={s.backTxt}>{'‹ Буцах'}</Text>
                </TouchableOpacity>
              )}
              <Text style={s.title}>{TITLES[step]}</Text>
              <TouchableOpacity style={s.closeBtn} onPress={() => router.back()}>
                <View style={s.closeBtnInner}>
                  <Text style={s.closeTxt}>{'✕'}</Text>
                </View>
              </TouchableOpacity>
            </LinearGradient>

            {/* Step dots */}
            <View style={s.dots}>
              {Array.from({ length: TOTAL }).map((_, i) => (
                <View key={i} style={[s.dot, i === step && s.dotActive]} />
              ))}
            </View>

            {/* ── Step 0: Нэр + хүйс + нууц үг ── */}
            {step === 0 && (
              <View style={s.form}>
                <Text style={s.hint}>{SUBS[0]}</Text>
                <TextInput
                  style={[s.input, nameError ? s.inputErr : null]}
                  placeholder="Нэр"
                  placeholderTextColor="#5BC8D8"
                  value={data.name}
                  onChangeText={v => set('name', v)}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="off"
                />
                {nameError ? <Text style={s.errTxt}>{nameError}</Text> : null}

                <Text style={s.label}>{'Хүйс'}</Text>
                <View style={s.gRow}>
                  {[{ l: 'Эрэгтэй', i: '♂' }, { l: 'Эмэгтэй', i: '♀' }].map(g => (
                    <TouchableOpacity key={g.l} style={s.gOpt} onPress={() => set('gender', g.l)}>
                      <View style={[s.gCircle, data.gender === g.l && s.gCircleOn]}>
                        <Text style={s.gIcon}>{g.i}</Text>
                      </View>
                      <Text style={s.gLbl}>{g.l}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={s.pwRow}>
                  <TextInput
                    style={[s.input, s.flex1, pwError ? s.inputErr : null]}
                    placeholder="Нууц үг (8+ тэмдэгт)"
                    placeholderTextColor="#5BC8D8"
                    autoCorrect={false}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={data.password}
                    onChangeText={v => set('password', v)}
                    secureTextEntry={!showPw}
                  />
                  <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPw(v => !v)}>
                    <Text style={s.eyeIcon}>{showPw ? '🙈' : '👁'}</Text>
                  </TouchableOpacity>
                </View>
                <View style={s.pwRow}>
                  <TextInput
                    style={[s.input, s.flex1]}
                    placeholder="Нууц үгийг давтах"
                    placeholderTextColor="#5BC8D8"
                    value={data.confirmPassword}
                    onChangeText={v => set('confirmPassword', v)}
                    secureTextEntry={!showPw2}
                  />
                  <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPw2(v => !v)}>
                    <Text style={s.eyeIcon}>{showPw2 ? '🙈' : '👁'}</Text>
                  </TouchableOpacity>
                </View>
                {pwError ? <Text style={s.errTxt}>{pwError}</Text> : null}
              </View>
            )}

            {/* ── Step 1: Байршил ── */}
            {step === 1 && (
              <View style={s.form}>
                <Text style={s.hint}>{SUBS[1]}</Text>
                <Text style={s.label}>{'Улс сонгох'}</Text>
                <ScrollView style={s.pickerList} showsVerticalScrollIndicator={false}>
                  {COUNTRIES.map(item => (
                    <TouchableOpacity
                      key={item}
                      style={[s.pickerItem, data.country === item && s.pickerItemSel]}
                      onPress={() => set('country', item)}
                    >
                      <Text style={[s.pickerTxt, data.country === item && s.pickerTxtSel]}>{item}</Text>
                      {data.country === item && <Text style={s.pickerCheck}>{'✓'}</Text>}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                {data.country === 'Монгол' && (
                  <>
                    <Text style={s.label}>{'Аймаг / Дүүрэг'}</Text>
                    <ScrollView style={s.pickerList} showsVerticalScrollIndicator={false}>
                      {MN_PROVINCES.map(item => (
                        <TouchableOpacity
                          key={item}
                          style={[s.pickerItem, data.province === item && s.pickerItemSel]}
                          onPress={() => set('province', item)}
                        >
                          <Text style={[s.pickerTxt, data.province === item && s.pickerTxtSel]}>{item}</Text>
                          {data.province === item && <Text style={s.pickerCheck}>{'✓'}</Text>}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </>
                )}
                <Text style={s.label}>{'Байршил'}</Text>
                <View style={s.gRow}>
                  {[{ l: 'Хот', i: '🏢' }, { l: 'Орон нутаг', i: '🌿' }].map(opt => (
                    <TouchableOpacity key={opt.l} style={s.gOpt} onPress={() => set('location', opt.l)}>
                      <View style={[s.gCircle, data.location === opt.l && s.gCircleOn]}>
                        <Text style={s.gIcon}>{opt.i}</Text>
                      </View>
                      <Text style={s.gLbl}>{opt.l}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* ── Step 2: Төрсөн огноо ── */}
            {step === 2 && (
              <View style={s.form}>
                <Text style={s.hint}>{SUBS[2]}</Text>
                <DateWheelPicker
                  year={data.birthYear} month={data.birthMonth} day={data.birthDay}
                  onChange={(y: number, m: number, d: number) =>
                    setData(prev => ({ ...prev, birthYear: y, birthMonth: m, birthDay: d }))
                  }
                />
                <View style={s.datePreview}>
                  <Text style={s.datePreviewTxt}>
                    {`${data.birthYear} оны ${data.birthMonth} сарын ${data.birthDay}`}
                  </Text>
                </View>
              </View>
            )}

            {/* ── Step 3: Нууц асуулт ── */}
            {step === 3 && (
              <View style={s.form}>
                <Text style={s.hint}>{SUBS[3]}</Text>
                <Text style={s.label}>{'Нууц асуулт сонгох'}</Text>
                <ScrollView style={s.pickerList} showsVerticalScrollIndicator={false}>
                  {SECURITY_QUESTIONS.map(item => (
                    <TouchableOpacity
                      key={item}
                      style={[s.pickerItem, data.securityQuestion === item && s.pickerItemSel]}
                      onPress={() => set('securityQuestion', item)}
                    >
                      <Text style={[s.pickerTxt, data.securityQuestion === item && s.pickerTxtSel]}>{item}</Text>
                      {data.securityQuestion === item && <Text style={s.pickerCheck}>{'✓'}</Text>}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <Text style={s.label}>{'Хариулт'}</Text>
                <TextInput
                  style={s.input}
                  placeholder="Хариултаа оруулна уу"
                  placeholderTextColor="#5BC8D8"
                  value={data.securityAnswer}
                  onChangeText={v => set('securityAnswer', v)}
                />
                <View style={s.consent}>
                  <Text style={s.consentTxt}>
                    {'🔒 Таны мэдээлэл найдвартай хадгалагдана. Бидний '}
                    <Text style={s.consentLink}>{'үйлчилгээний нөхцөл'}</Text>
                    {'-тэй зөвшөөрч байна.'}
                  </Text>
                </View>
              </View>
            )}

            {/* Footer */}
            <View style={s.footer}>
              <View style={s.divider} />
              {loading ? (
                <ActivityIndicator color="#EC407A" style={{ marginBottom: 8 }} />
              ) : (
                <TouchableOpacity onPress={goNext} activeOpacity={0.7}>
                  <Text style={s.confirm}>{confirmLabel}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Доод холбоос */}
          {step === 0 && (
            <View style={s.links}>
              <TouchableOpacity onPress={() => router.push('/(auth)/login' as any)}>
                <Text style={s.linkTxt}>
                  {'Аль хэдийн бүртгэлтэй юу?  '}
                  <Text style={s.linkBold}>{'Нэвтрэх →'}</Text>
                </Text>
              </TouchableOpacity>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// ── Date wheel picker ─────────────────────────────────────────────────────────
function DateWheelPicker({ year, month, day, onChange }: {
  year: number; month: number; day: number;
  onChange: (y: number, m: number, d: number) => void;
}) {
  const years  = Array.from({ length: 60 }, (_, i) => new Date().getFullYear() - i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const days   = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <View style={dp.row}>
      <View style={dp.col}>
        <Text style={dp.label}>{'Жил'}</Text>
        <ScrollView style={dp.scroll} showsVerticalScrollIndicator={false}>
          {years.map(y => (
            <TouchableOpacity key={y} style={[dp.item, year === y && dp.sel]}
              onPress={() => onChange(y, month, Math.min(day, new Date(y, month, 0).getDate()))}>
              <Text style={[dp.txt, year === y && dp.selTxt]}>{y}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <View style={dp.col}>
        <Text style={dp.label}>{'Сар'}</Text>
        <ScrollView style={dp.scroll} showsVerticalScrollIndicator={false}>
          {months.map(m => (
            <TouchableOpacity key={m} style={[dp.item, month === m && dp.sel]}
              onPress={() => onChange(year, m, Math.min(day, new Date(year, m, 0).getDate()))}>
              <Text style={[dp.txt, month === m && dp.selTxt]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <View style={dp.col}>
        <Text style={dp.label}>{'Өдөр'}</Text>
        <ScrollView style={dp.scroll} showsVerticalScrollIndicator={false}>
          {days.map(d => (
            <TouchableOpacity key={d} style={[dp.item, day === d && dp.sel]}
              onPress={() => onChange(year, month, d)}>
              <Text style={[dp.txt, day === d && dp.selTxt]}>{d}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const dp = StyleSheet.create({
  row:    { flexDirection: 'row', gap: 8, marginBottom: 12 },
  col:    { flex: 1 },
  label:  { color: '#999', fontSize: 12, fontWeight: '700', textAlign: 'center', marginBottom: 6 },
  scroll: { height: 180, backgroundColor: '#F8F8F8', borderRadius: 14 },
  item:   { paddingVertical: 10, alignItems: 'center' },
  sel:    { backgroundColor: '#FFE8F0', borderRadius: 10, marginHorizontal: 4 },
  txt:    { color: '#999', fontSize: 15 },
  selTxt: { color: '#EC407A', fontWeight: '900', fontSize: 16 },
});

const s = StyleSheet.create({
  container:    { flex: 1 },
  mosaic:       { position: 'absolute', bottom: 0, width, height: height * 0.55, flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden' },
  tile:         { width: 44, height: 44, borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', borderRadius: 4, margin: 1, backgroundColor: 'rgba(60,140,180,0.3)' },
  scroll:       { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },
  card:         { backgroundColor: 'white', borderRadius: 24, overflow: 'hidden', elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 16 },
  header:       { paddingVertical: 18, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 58 },
  backBtn:      { position: 'absolute', left: 16 },
  backTxt:      { color: 'white', fontSize: 16, fontWeight: '700' },
  title:        { fontSize: 20, fontWeight: '700', color: 'white' },
  closeBtn:     { position: 'absolute', right: 16 },
  closeBtnInner:{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  closeTxt:     { color: 'white', fontSize: 14, fontWeight: '600' },
  dots:         { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 16, paddingBottom: 4 },
  dot:          { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E0E0E0' },
  dotActive:    { backgroundColor: '#EC407A', width: 24, borderRadius: 5 },
  form:         { padding: 20, gap: 10 },
  hint:         { fontSize: 14, color: '#888', textAlign: 'center', marginBottom: 4 },
  label:        { fontSize: 13, fontWeight: '700', color: '#555', marginBottom: 4, marginLeft: 4 },
  input:        { backgroundColor: '#F2F2F2', borderRadius: 30, paddingHorizontal: 20, paddingVertical: 16, fontSize: 16, color: 'black', textAlign: 'center' },
  inputErr:     { borderWidth: 1.5, borderColor: '#FF3B30' },
  flex1:        { flex: 1 },
  errTxt:       { fontSize: 12, color: '#EC407A', fontWeight: '600', textAlign: 'center', marginTop: -4 },
  pwRow:        { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn:       { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F2F2F2', justifyContent: 'center', alignItems: 'center' },
  eyeIcon:      { fontSize: 18 },
  gRow:         { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 4 },
  gOpt:         { alignItems: 'center', gap: 6 },
  gCircle:      { width: 56, height: 56, borderRadius: 28, backgroundColor: '#F2F2F2', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#E0E0E0' },
  gCircleOn:    { backgroundColor: '#FFE8F0', borderColor: '#EC407A' },
  gIcon:        { fontSize: 22 },
  gLbl:         { fontSize: 12, color: '#888', fontWeight: '600' },
  pickerList:   { maxHeight: 200, backgroundColor: '#F8F8F8', borderRadius: 16, marginBottom: 4 },
  pickerItem:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  pickerItemSel:{ backgroundColor: '#FFE8F0' },
  pickerTxt:    { fontSize: 15, color: '#555' },
  pickerTxtSel: { color: '#EC407A', fontWeight: '800' },
  pickerCheck:  { color: '#EC407A', fontSize: 16, fontWeight: '800' },
  datePreview:  { backgroundColor: '#FFF0F5', borderRadius: 14, padding: 14, alignItems: 'center', marginBottom: 4 },
  datePreviewTxt:{ color: '#EC407A', fontSize: 18, fontWeight: '900' },
  consent:      { backgroundColor: '#F8F8F8', borderRadius: 14, padding: 14 },
  consentTxt:   { color: '#888', fontSize: 13, lineHeight: 20 },
  consentLink:  { color: '#EC407A', fontWeight: '800', textDecorationLine: 'underline' },
  footer:       { paddingBottom: 24 },
  divider:      { height: 1, backgroundColor: '#F0F0F0', marginBottom: 20 },
  confirm:      { fontSize: 17, fontWeight: '800', color: '#1A1A1A', textAlign: 'center' },
  links:        { marginTop: 24, alignItems: 'center' },
  linkTxt:      { fontSize: 16, color: 'black', textAlign: 'center' },
  linkBold:     { fontWeight: '800', color: 'black' },
});
