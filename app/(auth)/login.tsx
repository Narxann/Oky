import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Dimensions, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../hooks/useAuth';

const { width, height } = Dimensions.get('window');

type Screen = 'login' | 'forgot_name' | 'forgot_question' | 'forgot_newpw';

const TILES = Array.from({ length: 80 }, (_, i) => i);

export default function LoginScreen() {
  const router = useRouter();
  const { login, loading, error, setError,
          checkUserExists, verifySecurityAnswer, resetPassword } = useAuth();

  const [screen,    setScreen]   = useState<Screen>('login');
  const [name,      setName]     = useState('');
  const [password,  setPassword] = useState('');
  const [showPw,    setShowPw]   = useState(false);
  const [fName,     setFName]    = useState('');
  const [fUserId,   setFUserId]  = useState('');
  const [fQuestion, setFQuestion]= useState('');
  const [fAnswer,   setFAnswer]  = useState('');
  const [fNewPw,    setFNewPw]   = useState('');
  const [fNewPw2,   setFNewPw2]  = useState('');
  const [showFPw,   setShowFPw]  = useState(false);
  const [showFPw2,  setShowFPw2] = useState(false);

  const clearErr = () => setError(null);

  const resetForgot = () => {
    setFName(''); setFUserId(''); setFQuestion('');
    setFAnswer(''); setFNewPw(''); setFNewPw2('');
    setScreen('login'); clearErr();
  };

  const handleLogin = async () => {
    clearErr();
    if (!name.trim()) return Alert.alert('Анхааруулга', 'Нэрээ оруулна уу.');
    if (!password)    return Alert.alert('Анхааруулга', 'Нууц үгээ оруулна уу.');
    const res = await login(name.trim(), password);
    if (res.success) router.replace('/(home)' as any);
    else Alert.alert('Алдаа', 'Нэр эсвэл нууц үг буруу байна.');
  };

  const handleForgotStep1 = async () => {
    clearErr();
    if (!fName.trim()) return Alert.alert('Анхааруулга', 'Нэрээ оруулна уу.');
    const res = await checkUserExists(fName.trim());
    if (res.success && res.userId && res.securityQuestion) {
      setFUserId(res.userId);
      setFQuestion(res.securityQuestion);
      setScreen('forgot_question');
    } else {
      Alert.alert('Алдаа', 'Энэ нэртэй хэрэглэгч олдсонгүй.');
    }
  };

  const handleForgotStep2 = async () => {
    clearErr();
    if (!fAnswer.trim()) return Alert.alert('Анхааруулга', 'Хариултаа оруулна уу.');
    if (!fUserId) return Alert.alert('Алдаа', 'Хэрэглэгч тодорхойгүй. Дахин оролдоно уу.');
    const res = await verifySecurityAnswer(fUserId, fAnswer);
    if (res.success) setScreen('forgot_newpw');
    else Alert.alert('Алдаа', 'Хариулт буруу байна.');
  };

  const handleForgotStep3 = async () => {
    clearErr();
    if (fNewPw.length < 8)  return Alert.alert('Анхааруулга', 'Нууц үг 8+ тэмдэгт байх ёстой.');
    if (fNewPw !== fNewPw2) return Alert.alert('Алдаа', 'Нууц үг таарахгүй байна.');
    if (!fUserId) return Alert.alert('Алдаа', 'Хэрэглэгч тодорхойгүй. Дахин оролдоно уу.');
    const res = await resetPassword(fUserId, fNewPw);
    if (res.success) {
      Alert.alert('Амжилттай 🎉', 'Нууц үг амжилттай өөрчлөгдлөө!', [
        { text: 'Нэвтрэх', onPress: () => router.replace('/(auth)/login' as any) },
      ]);
    } else {
      Alert.alert('Алдаа', 'Нууц үг өөрчлөхөд алдаа гарлаа.');
    }
  };

  const handleBack = () => {
    if (screen === 'login')                router.back();
    else if (screen === 'forgot_name')     resetForgot();
    else if (screen === 'forgot_question') setScreen('forgot_name');
    else if (screen === 'forgot_newpw')    setScreen('forgot_question');
  };

  const TITLES: Record<Screen, string> = {
    login:           'Нэвтрэх',
    forgot_name:     'Нууц үг сэргээх',
    forgot_question: 'Нууц асуулт',
    forgot_newpw:    'Шинэ нууц үг',
  };

  const onPressFn =
    screen === 'login'           ? handleLogin :
    screen === 'forgot_name'     ? handleForgotStep1 :
    screen === 'forgot_question' ? handleForgotStep2 :
                                   handleForgotStep3;

  const confirmLabel = screen === 'forgot_newpw' ? '✓ Нууц үг өөрчлөх' : 'Үргэлжлүүлэх';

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
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={s.kav}
      >
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">

          <View style={s.card}>
            {/* Header */}
            <LinearGradient colors={['#F06292', '#EC407A']} style={s.header}>
              {screen !== 'login' && (
                <TouchableOpacity style={s.backBtn} onPress={handleBack}>
                  <Text style={s.backTxt}>{'‹ Буцах'}</Text>
                </TouchableOpacity>
              )}
              <Text style={s.title}>{TITLES[screen]}</Text>
              <TouchableOpacity style={s.closeBtn} onPress={() => router.back()}>
                <View style={s.closeBtnInner}>
                  <Text style={s.closeTxt}>{'✕'}</Text>
                </View>
              </TouchableOpacity>
            </LinearGradient>

            {/* Login */}
            {screen === 'login' && (
              <View style={s.form}>
                <TextInput
                  style={s.input}
                  placeholder="Нэр"
                  placeholderTextColor="#5BC8D8"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="none"
                  autoCorrect={false}
                  spellCheck={false}
                />
                <View style={s.pwRow}>
                  <TextInput
                    style={[s.input, s.flex1]}
                    placeholder="Нууц үг"
                    placeholderTextColor="#5BC8D8"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPw}
                  />
                  <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPw(v => !v)}>
                    <Text style={s.eyeIcon}>{showPw ? '🙈' : '👁'}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Forgot 1: нэр */}
            {screen === 'forgot_name' && (
              <View style={s.form}>
                <Text style={s.hint}>{'Бүртгэлтэй нэрээ оруулна уу'}</Text>
                <TextInput
                  style={s.input}
                  placeholder="Нэр"
                  placeholderTextColor="#5BC8D8"
                  value={fName}
                  onChangeText={setFName}
                  autoCapitalize="words"
                />
              </View>
            )}

            {/* Forgot 2: нууц асуулт */}
            {screen === 'forgot_question' && (
              <View style={s.form}>
                <View style={s.questionBox}>
                  <Text style={s.questionLabel}>{'Нууц асуулт:'}</Text>
                  <Text style={s.questionText}>{fQuestion}</Text>
                </View>
                <TextInput
                  style={s.input}
                  placeholder="Хариултаа оруулна уу"
                  placeholderTextColor="#5BC8D8"
                  value={fAnswer}
                  onChangeText={setFAnswer}
                />
              </View>
            )}

            {/* Forgot 3: шинэ нууц үг */}
            {screen === 'forgot_newpw' && (
              <View style={s.form}>
                <Text style={s.hint}>{'Шинэ нууц үгээ оруулна уу'}</Text>
                <View style={s.pwRow}>
                  <TextInput
                    style={[s.input, s.flex1]}
                    placeholder="Шинэ нууц үг (8+ тэмдэгт)"
                    placeholderTextColor="#5BC8D8"
                    value={fNewPw}
                    onChangeText={setFNewPw}
                    secureTextEntry={!showFPw}
                  />
                  <TouchableOpacity style={s.eyeBtn} onPress={() => setShowFPw(v => !v)}>
                    <Text style={s.eyeIcon}>{showFPw ? '🙈' : '👁'}</Text>
                  </TouchableOpacity>
                </View>
                {(fNewPw.length > 0 && fNewPw.length < 8) && (
                  <Text style={s.errTxt}>{'8-с дээш тэмдэгт байх ёстой'}</Text>
                )}
                <View style={s.pwRow}>
                  <TextInput
                    style={[s.input, s.flex1]}
                    placeholder="Нууц үгээ давтана уу"
                    placeholderTextColor="#5BC8D8"
                    value={fNewPw2}
                    onChangeText={setFNewPw2}
                    secureTextEntry={!showFPw2}
                  />
                  <TouchableOpacity style={s.eyeBtn} onPress={() => setShowFPw2(v => !v)}>
                    <Text style={s.eyeIcon}>{showFPw2 ? '🙈' : '👁'}</Text>
                  </TouchableOpacity>
                </View>
                {(fNewPw.length > 0 && fNewPw2.length > 0 && fNewPw !== fNewPw2) && (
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
                <TouchableOpacity onPress={onPressFn} activeOpacity={0.7}>
                  <Text style={s.confirm}>{confirmLabel}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Доод холбоосууд */}
          {screen === 'login' && (
            <View style={s.links}>
              <TouchableOpacity onPress={() => router.push('/(auth)/register' as any)}>
                <Text style={s.linkTxt}>
                  {'Бүртгэлгүй юу?  '}
                  <Text style={s.linkBold}>{'Бүртгүүлэх'}</Text>
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => { resetForgot(); setScreen('forgot_name'); }}
                style={s.mt12}
              >
                <Text style={s.linkTxt}>
                  {'Нууц үгээ мартсан уу?  '}
                  <Text style={s.linkBold}>{'Сэргээх'}</Text>
                </Text>
              </TouchableOpacity>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  container:    { flex: 1 },
  mosaic:       { position: 'absolute', bottom: 0, width, height: height * 0.55, flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden' },
  tile:         { width: 44, height: 44, borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', borderRadius: 4, margin: 1, backgroundColor: 'rgba(60,140,180,0.3)' },
  kav:          { flex: 1 },
  scroll:       { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },
  card:         { backgroundColor: 'white', borderRadius: 24, overflow: 'hidden', elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 16 },
  header:       { paddingVertical: 18, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 58 },
  backBtn:      { position: 'absolute', left: 16 },
  backTxt:      { color: 'white', fontSize: 16, fontWeight: '700' },
  title:        { fontSize: 20, fontWeight: '700', color: 'white' },
  closeBtn:     { position: 'absolute', right: 16 },
  closeBtnInner:{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  closeTxt:     { color: 'white', fontSize: 14, fontWeight: '600' },
  form:         { padding: 20, gap: 12 },
  hint:         { fontSize: 14, color: '#888', textAlign: 'center', marginBottom: 4 },
  input:        { backgroundColor: '#F2F2F2', borderRadius: 30, paddingHorizontal: 20, paddingVertical: 16, fontSize: 16, color: 'black', textAlign: 'center' },
  flex1:        { flex: 1 },
  errTxt:       { fontSize: 12, color: '#EC407A', fontWeight: '600', textAlign: 'center', marginTop: -4 },
  pwRow:        { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn:       { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F2F2F2', justifyContent: 'center', alignItems: 'center' },
  eyeIcon:      { fontSize: 18 },
  questionBox:  { backgroundColor: '#FFF5F8', borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: '#F48FB1' },
  questionLabel:{ fontSize: 12, fontWeight: '700', color: '#F48FB1', marginBottom: 6 },
  questionText: { fontSize: 15, fontWeight: '700', color: '#333', textAlign: 'center', lineHeight: 22 },
  footer:       { paddingBottom: 24 },
  divider:      { height: 1, backgroundColor: '#F0F0F0', marginBottom: 20 },
  confirm:      { fontSize: 17, fontWeight: '800', color: '#1A1A1A', textAlign: 'center' },
  links:        { marginTop: 24, alignItems: 'center' },
  linkTxt:      { fontSize: 14, color: 'blsck', textAlign: 'center' },
  linkBold:     { fontWeight: '800', color: 'black' },
  mt12:         { marginTop: 12 },
});
