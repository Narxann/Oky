/**
 * app/forgot-password.tsx
 * Standalone forgot password screen (3 алхам).
 * login.tsx дотор энэ flow inline байдаг — энэ файл standalone хуудас.
 * useAuth → SQLite, network дуудлагагүй.
 */
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Dimensions, KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';

const { width, height } = Dimensions.get('window');
const TILES = Array.from({ length: 80 }, (_, i) => i);

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { checkUserExists, verifySecurityAnswer, resetPassword, loading, error, setError } = useAuth();

  const [step,     setStep]    = useState<1 | 2 | 3>(1);
  const [name,     setName]    = useState('');
  const [userId,   setUserId]  = useState('');
  const [question, setQuestion]= useState('');
  const [answer,   setAnswer]  = useState('');
  const [newPw,    setNewPw]   = useState('');
  const [newPw2,   setNewPw2]  = useState('');

  const clearErr = () => setError(null);

  const handleStep1 = async () => {
    clearErr();
    if (!name.trim()) return Alert.alert('Анхааруулга', 'Нэрээ оруулна уу.');
    const res = await checkUserExists(name.trim());
    if (res.success && res.userId && res.securityQuestion) {
      setUserId(res.userId);
      setQuestion(res.securityQuestion);
      setStep(2);
    } else {
      Alert.alert('Алдаа', 'Энэ нэртэй хэрэглэгч олдсонгүй.');
    }
  };

  const handleStep2 = async () => {
    clearErr();
    if (!answer.trim()) return Alert.alert('Анхааруулга', 'Хариултаа оруулна уу.');
    if (!userId) return Alert.alert('Алдаа', 'Хэрэглэгч тодорхойгүй. Дахин оролдоно уу.');
    const res = await verifySecurityAnswer(userId, answer);
    if (res.success) {
      setStep(3);
    } else {
      Alert.alert('Алдаа', 'Нууц асуултын хариулт буруу байна.');
    }
  };

  const handleStep3 = async () => {
    clearErr();
    if (newPw.length < 8)  return Alert.alert('Анхааруулга', 'Нууц үг 8+ тэмдэгт байх ёстой.');
    if (newPw !== newPw2)  return Alert.alert('Алдаа', 'Нууц үг таарахгүй байна.');
    if (!userId) return Alert.alert('Алдаа', 'Хэрэглэгч тодорхойгүй. Дахин оролдоно уу.');
    const res = await resetPassword(userId, newPw);
    if (res.success) {
      Alert.alert('Амжилттай 🎉', 'Нууц үг амжилттай өөрчлөгдлөө!', [
        { text: 'Нэвтрэх', onPress: () => router.replace('/(auth)/login' as any) },
      ]);
    } else {
      Alert.alert('Алдаа', 'Нууц үг өөрчлөхөд алдаа гарлаа.');
    }
  };

  const onPress = step === 1 ? handleStep1 : step === 2 ? handleStep2 : handleStep3;
  const confirmLabel = step === 3 ? '✓ Нууц үг өөрчлөх' : 'Үргэлжлүүлэх';

  const TITLES = ['', 'Нууц үг сэргээх', 'Нууц асуулт', 'Шинэ нууц үг'];

  return (
    <View style={s.container}>
      <LinearGradient colors={['#7DD8F0', '#5BC8E8']} style={StyleSheet.absoluteFill} />

      <View style={[s.mosaic, { pointerEvents: 'none' } as any]}>
        {TILES.map((i) => (
          <View key={i} style={[s.tile, { opacity: (i % 4) * 0.1 + 0.1 }]} />
        ))}
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={s.card}>

          {/* Header */}
          <LinearGradient colors={['#F06292', '#EC407A']} style={s.header}>
            {step > 1 && (
              <TouchableOpacity style={s.backBtn} onPress={() => setStep(s => (s - 1) as any)}>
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
            {[1, 2, 3].map((n) => (
              <View key={n} style={[s.dot, step === n && s.dotActive]} />
            ))}
          </View>

          {/* ── Алхам 1: Нэр ── */}
          {step === 1 && (
            <View style={s.form}>
              <Text style={s.hint}>{'Бүртгэлтэй нэрээ оруулна уу'}</Text>
              <TextInput
                style={s.input}
                placeholder="Нэр"
                placeholderTextColor="#5BC8D8"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>
          )}

          {/* ── Алхам 2: Нууц асуулт ── */}
          {step === 2 && (
            <View style={s.form}>
              <View style={s.questionBox}>
                <Text style={s.questionLabel}>{'Нууц асуулт:'}</Text>
                <Text style={s.questionText}>{question}</Text>
              </View>
              <TextInput
                style={s.input}
                placeholder="Хариултаа оруулна уу"
                placeholderTextColor="#5BC8D8"
                value={answer}
                onChangeText={setAnswer}
                autoCapitalize="none"
              />
            </View>
          )}

          {/* ── Алхам 3: Шинэ нууц үг ── */}
          {step === 3 && (
            <View style={s.form}>
              <Text style={s.hint}>{'Шинэ нууц үгээ оруулна уу'}</Text>
              <TextInput
                style={s.input}
                placeholder="Шинэ нууц үг (8+ тэмдэгт)"
                placeholderTextColor="#5BC8D8"
                value={newPw}
                onChangeText={setNewPw}
                secureTextEntry
              />
              {newPw.length > 0 && newPw.length < 8 && (
                <Text style={s.errTxt}>{'8-с дээш тэмдэгт байх ёстой'}</Text>
              )}
              <TextInput
                style={s.input}
                placeholder="Нууц үгийг давтах"
                placeholderTextColor="#5BC8D8"
                value={newPw2}
                onChangeText={setNewPw2}
                secureTextEntry
              />
              {newPw.length > 0 && newPw2.length > 0 && newPw !== newPw2 && (
                <Text style={s.errTxt}>{'Нууц үг таарахгүй байна'}</Text>
              )}
            </View>
          )}

          {/* Footer */}
          <View style={s.footer}>
            <View style={s.divider} />
            {loading ? (
              <ActivityIndicator color="#EC407A" style={{ marginBottom: 8 }} />
            ) : (
              <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
                <Text style={s.confirm}>{confirmLabel}</Text>
              </TouchableOpacity>
            )}
          </View>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  container:     { flex: 1 },
  mosaic:        { position: 'absolute', bottom: 0, width, height: height * 0.55, flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden' },
  tile:          { width: 44, height: 44, borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', borderRadius: 4, margin: 1, backgroundColor: 'rgba(60,140,180,0.3)' },
  card:          { backgroundColor: 'white', borderRadius: 24, overflow: 'hidden', elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 16 },
  header:        { paddingVertical: 18, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 58 },
  backBtn:       { position: 'absolute', left: 16 },
  backTxt:       { color: 'white', fontSize: 16, fontWeight: '700' },
  title:         { fontSize: 20, fontWeight: '700', color: 'white' },
  closeBtn:      { position: 'absolute', right: 16 },
  closeBtnInner: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  closeTxt:      { color: 'white', fontSize: 14, fontWeight: '600' },
  dots:          { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 16, paddingBottom: 4 },
  dot:           { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E0E0E0' },
  dotActive:     { backgroundColor: '#EC407A', width: 24, borderRadius: 5 },
  form:          { padding: 20, gap: 12 },
  hint:          { fontSize: 14, color: '#888', textAlign: 'center', marginBottom: 4 },
  input:         { backgroundColor: '#F2F2F2', borderRadius: 30, paddingHorizontal: 20, paddingVertical: 16, fontSize: 16, color: '#333', textAlign: 'center' },
  errTxt:        { fontSize: 12, color: '#EC407A', fontWeight: '600', textAlign: 'center', marginTop: -4 },
  questionBox:   { backgroundColor: '#FFF5F8', borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: '#F48FB1' },
  questionLabel: { fontSize: 12, fontWeight: '700', color: '#F48FB1', marginBottom: 6 },
  questionText:  { fontSize: 15, fontWeight: '700', color: '#333', textAlign: 'center', lineHeight: 22 },
  footer:        { paddingBottom: 24 },
  divider:       { height: 1, backgroundColor: '#F0F0F0', marginBottom: 20 },
  confirm:       { fontSize: 17, fontWeight: '800', color: '#1A1A1A', textAlign: 'center' },
});
