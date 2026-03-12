/**
 * app/index.tsx — Welcome screen
 * Анх нээхэд: Бүртгүүлэх / Нэвтрэх
 * Background: үргэлж village дүрс
 */
import React from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, Dimensions, Image
} from 'react-native'
import { useRouter } from 'expo-router'
import VillageBg  from './components/ThemeSceneBg'

const { width, height } = Dimensions.get('window')

// ── Oki logo ──────────────────────────────────────────────────────────────────
function OkiLogo({ size = 64 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size }}>
      <Image
        source={require('../assets/images/circle.png')}
        style={{ width: size, height: size }}
        resizeMode="cover"
      />
    </View>
  )
}

export default function WelcomeScreen() {
  const router = useRouter()

  return (
    <View style={s.container}>
      <VillageBg />

      {/* Header: logo + гарчиг */}
      <View style={s.header}>
        <OkiLogo size={64} />
        <View style={s.titleWrap}>
          <Text style={s.appName}>Оки-д тавтай морил</Text>
          <Text style={s.subtitle}>{'Чиний бие, чиний эрүүл мэнд\nбас чиний Оки.'}</Text>
        </View>
      </View>

      {/* Товчнуудын card */}
      <View style={s.card}>
        <TouchableOpacity
          style={s.cardBtn}
          activeOpacity={0.75}
          onPress={() => router.push('/(auth)/register' as any)}
        >
          <Text style={s.cardBtnTxt}>Бүртгүүлэх</Text>
        </TouchableOpacity>
        <View style={s.divider}/>
        <TouchableOpacity
          style={s.cardBtn}
          activeOpacity={0.75}
          onPress={() => router.push('/(auth)/login' as any)}
        >
          <Text style={s.cardBtnTxt}>Нэвтрэх</Text>
        </TouchableOpacity>
      </View>

      <View style={s.bottom}>
        <TouchableOpacity style={s.langBtn}>
          <Text style={s.langTxt}>Мэдээлэл</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.langBtn}>
          <Text style={s.langTxt}>Монгол</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  container:  { flex:1, alignItems:'center' },
  header:     {
    flexDirection:'row', alignItems:'center',
    marginTop: height * 0.1,
    paddingHorizontal:24, alignSelf:'flex-start', gap:14,
  },
  titleWrap:  { flex:1 },
  appName:    { fontSize:22, fontWeight:'900', color:'#FF8C00' },
  subtitle:   { fontSize:13, color:'#FF8C00', lineHeight:19, marginTop:3, fontWeight:'500' },

  card: {
    backgroundColor:'white',
    borderRadius:20,
    width: width - 48,
    marginTop: height * 0.06,
    elevation:8,
    shadowColor:'#000',
    shadowOffset:{width:0,height:4},
    shadowOpacity:0.1, shadowRadius:14,
    overflow:'hidden',
  },
  cardBtn:    { paddingVertical:26, alignItems:'center' },
  cardBtnTxt: { fontSize:17, fontWeight:'700', color:'#1A1A1A' },
  divider:    { height:1, backgroundColor:'#F0F0F0', marginHorizontal:20 },

  links: {
    alignItems:'flex-end', alignSelf:'flex-end',
    paddingRight:24, marginTop:14, gap:6,
  },
  linkTxt: {
    fontSize:13, color:'#1A1A1A',
    textDecorationLine:'underline', fontWeight:'500',
  },

  bottom: {
    position:'absolute', bottom:44,
    flexDirection:'row', gap:12,
  },
  langBtn: {
    backgroundColor:'rgba(200,220,240,0.75)',
    paddingHorizontal:24, paddingVertical:10,
    borderRadius:24,
  },
  langTxt: { fontSize:14, fontWeight:'600', color:'#444' },
})
