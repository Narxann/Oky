/**
 * InfoCard.tsx — хүүхдэд зориулсан, хөгжилтэй дизайн
 */
import React, { useState, useRef, useCallback, useEffect } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, Dimensions,
  Animated, ScrollView, TextInput, Platform, Keyboard,
  PanResponder, Alert, KeyboardAvoidingView,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

const { height } = Dimensions.get('window')

export const INFOCARD_CLOSED = 130
const        INFOCARD_OPEN   = height * 0.84

export interface DayData {
  moods: string[]; symptoms: string[]
  energy: string | null; flow: string | null; diary: string
}
export const emptyDay = (): DayData =>
  ({ moods:[], symptoms:[], energy:null, flow:null, diary:'' })

const FLOW_OPTS    = [{label:'Маш бага',icon:'🩸'},{label:'Бага',icon:'🩸🩸'},{label:'Дунд',icon:'🩸🩸🩸'},{label:'Их',icon:'🩸🩸🩸🩸'},{label:'Маш их',icon:'🩸🩸🩸🩸🩸'}]
const SYMPTOM_OPTS = [{label:'Нуруу өвдөж байна',icon:'🦴'},{label:'Аарцаг өвдөж байна',icon:'⚡'},{label:'Толгой өвдөж байна',icon:'🤕'},{label:'Арьсны тууралт гарсан байна',icon:'🌿'},{label:'Хүзүү өвдөж байна',icon:'💢'},{label:'Ядарч байна',icon:'😴'},{label:'Хөх өвчин орсон',icon:'💗'}]
const MOOD_OPTS    = [{label:'Нойр хүрж байна',icon:'😪'},{label:'Гоё байна',icon:'🥰'},{label:'Гунигтай байна',icon:'😢'},{label:'Уурлаж хүрж байна',icon:'😠'},{label:'Мэдэхгүй байна',icon:'😑'},{label:'Баяртай мэдээ сонссон',icon:'😊'},{label:'Ядарч байна',icon:'😤'},{label:'Тайван байна',icon:'😌'}]
const ENERGY_OPTS  = [{label:'Багахан',icon:'🪫'},{label:'Дунд зэрэг',icon:'🔋'},{label:'Эрч хүчтэй',icon:'⚡'},{label:'Маш их эрч хүчтэй',icon:'🔥'}]

export function daySummaryEmojis(d: DayData): string {
  const e: string[] = []
  if (d.flow) e.push('🩸')
  if (d.energy==='Эрч хүчтэй'||d.energy==='Өндөр') e.push('⚡')
  else if (d.energy==='Бага') e.push('😴')
  if (d.moods.includes('Баяртай')) e.push('😊')
  if (d.moods.includes('Гунигтай')) e.push('😢')
  if (d.moods.includes('Уурлаж байна')) e.push('😠')
  if (d.symptoms.length) e.push('🌡️')
  if (d.diary.trim()) e.push('✏️')
  return e.slice(0,5).join(' ')
}

// ── Chip ──────────────────────────────────────────────────────────────────────
function Chip({ icon, label, selected, onPress, color='#EC407A' }:{
  icon:string; label:string; selected:boolean; onPress:()=>void; color?:string
}) {
  return (
    <TouchableOpacity
      onPress={onPress} activeOpacity={0.7}
      style={selected
        ? [ch.wrap, {backgroundColor:color, borderColor:color,
            elevation:5, shadowColor:color, shadowOpacity:0.4}]
        : ch.wrap
      }
    >
      <Text style={ch.icon}>{icon}</Text>
      <Text style={[ch.lbl, selected && {color:'white', fontWeight:'900'}]}>{label}</Text>
      {selected && <Text style={ch.check}>✓</Text>}
    </TouchableOpacity>
  )
}
const ch = StyleSheet.create({
  wrap:  { flexDirection:'row', alignItems:'center', gap:6,
    paddingHorizontal:13, paddingVertical:10, borderRadius:999,
    borderWidth:2, borderColor:'#E0E0E0', backgroundColor:'white', margin:3,
    elevation:1, shadowColor:'#000', shadowOffset:{width:0,height:1},
    shadowOpacity:0.06, shadowRadius:3 },
  icon:  { fontSize:16 },
  lbl:   { fontSize:13, fontWeight:'600', color:'#666' },
  check: { fontSize:12, color:'white', fontWeight:'900', marginLeft:1 },
})

// ── Section Header ────────────────────────────────────────────────────────────
function SectionHeader({ emoji, title, color='#555' }:{emoji:string;title:string;color?:string}) {
  return (
    <View style={sh.row}>
      <View style={[sh.iconBg, {backgroundColor:color+'18'}]}>
        <Text style={sh.iconTxt}>{emoji}</Text>
      </View>
      <Text style={[sh.title, {color}]}>{title}</Text>
    </View>
  )
}
const sh = StyleSheet.create({
  row:    { flexDirection:'row', alignItems:'center', gap:9,
    marginTop:14, marginBottom:8 },
  iconBg: { width:32, height:32, borderRadius:10, alignItems:'center', justifyContent:'center' },
  iconTxt:{ fontSize:17 },
  title:  { fontSize:14, fontWeight:'900', letterSpacing:0.2 },
})

// ── MAIN ──────────────────────────────────────────────────────────────────────
export interface InfoCardProps {
  day:number; month:number; year:number
  periodDays:number[]; cycleDays:number
  onTogglePeriod:()=>void
  allData:Record<number,DayData>
  onUpdateData:(day:number, patch:Partial<DayData>)=>void
}

const NOW = new Date()

export default function InfoCard({
  day, month, year, periodDays, onTogglePeriod, allData, onUpdateData
}: InfoCardProps) {
  const [expanded,  setExpanded]  = useState(false)
  const [tab,       setTab]       = useState<'period'|'note'>('period')
  const [kbShowing, setKbShowing] = useState(false)
  const anim        = useRef(new Animated.Value(0)).current
  const scrollRef   = useRef<ScrollView>(null)
  const diaryRef    = useRef<TextInput>(null)

  const data     = allData[day] ?? emptyDay()
  const isPeriod = periodDays.includes(day)
  const hasData  = !!(data.diary.trim()||data.moods.length||data.symptoms.length||data.flow||data.energy)
  const summary  = daySummaryEmojis(data)
  const DOW      = ['Ня','Да','Мя','Лх','Пү','Ба','Бя']
  const dow      = DOW[new Date(year,month-1,day).getDay()]
  const isFuture = new Date(year,month-1,day) > new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate())

  // ── Keyboard listener ─────────────────────────────────────────────────────
  useEffect(()=>{
    const onShow = Keyboard.addListener(
      Platform.OS==='ios'?'keyboardWillShow':'keyboardDidShow', ()=>{
        setKbShowing(true)
        // diary харагдахын тулд жаахан хойшлуулж scroll
        setTimeout(()=>scrollRef.current?.scrollToEnd({animated:true}), 150)
      }
    )
    const onHide = Keyboard.addListener(
      Platform.OS==='ios'?'keyboardWillHide':'keyboardDidHide', ()=>setKbShowing(false)
    )
    return ()=>{ onShow.remove(); onHide.remove() }
  },[])

  // ── Animate open/close ────────────────────────────────────────────────────
  const expand = useCallback((open:boolean)=>{
    if(!open) Keyboard.dismiss()
    setExpanded(open)
    Animated.spring(anim,{
      toValue:open?1:0, useNativeDriver:false, friction:8, tension:48,
    }).start()
  },[anim])

  // ── Pan: дээш scroll → нээнэ ──────────────────────────────────────────────
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: ()=>true,
    onMoveShouldSetPanResponder:  (_,g)=>Math.abs(g.dy)>8,
    onPanResponderRelease: (_,g)=>{
      if(g.dy < -25) expand(true)
      if(g.dy >  35) expand(false)
    },
  })).current

  // ── Data helpers ──────────────────────────────────────────────────────────
  const upd = useCallback((p:Partial<DayData>)=>onUpdateData(day,p),[day,onUpdateData])
  const tog  = (k:'moods'|'symptoms', v:string)=>{
    const c=data[k]; upd({[k]:c.includes(v)?c.filter(x=>x!==v):[...c,v]})
  }
  const guard = (cb:()=>void)=>{
    if(isFuture){
      Alert.alert('🌸 Ирээдүйн өдөр!',
        'Энэ өдөр ирэхийг хүлээгээрэй 🐱\nТэр үед тэмдэглэл нэмж болно!',
        [{text:'За, ойлголоо! 🌈', style:'cancel'}])
      return
    }
    cb()
  }

  const cardH = anim.interpolate({
    inputRange:[0,1], outputRange:[INFOCARD_CLOSED, INFOCARD_OPEN]
  })

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <Animated.View style={[s.card,{height:cardH}]}>

      {/* ─── HANDLE (pan + дарж нээх) ──────────────────────────────────────── */}
      <View {...pan.panHandlers} style={s.handleZone}>
        <View style={s.handleBar}/>
      </View>

      {/* ─── ХААГДСАН ТОМ ТОВЧ ───────────────────────────────────────────────
          Scroll дээш → нэмэлтэй нэг гоё товч харагдана
      ──────────────────────────────────────────────────────────────────────── */}
      <View style={s.closedArea}>
        <View style={s.closedTopRow}>
          {/* Огноо */}
          <View>
            <Text style={s.closedDate}>{month}/{day}</Text>
            <Text style={s.closedDow}>{dow}{isFuture?' 🔒':''}</Text>
          </View>
          {/* Summary emoji */}
          {summary ? (
            <View style={s.summaryBubble}>
              <Text style={s.summaryText}>{summary}</Text>
            </View>
          ) : (
            <View style={s.summaryBubble}>
              <Text style={s.summaryText}>{isFuture?'🔮':'🌸'}</Text>
            </View>
          )}
        </View>

        {/* ── ТОМ НЭГ ГОЁ ТОВЧ ── */}
        <TouchableOpacity
          onPress={()=>guard(()=>expand(true))}
          activeOpacity={0.85}
          style={s.bigBtn}
        >
          <LinearGradient
            colors={
              isFuture   ? ['#CFD8DC','#90A4AE'] :
              isPeriod   ? ['#F48FB1','#E91E63'] :
              hasData    ? ['#80CBC4','#00897B'] :
                           ['#FFB3C1','#FF6B9D']
            }
            style={s.bigBtnGrad}
            start={{x:0,y:0}} end={{x:1,y:0}}
          >
            <View style={s.bigBtnIconCircle}>
              <Text style={s.bigBtnIconText}>
                {isFuture?'🔮': isPeriod?'🩸': hasData?'📖':'✨'}
              </Text>
            </View>
            <View style={s.bigBtnContent}>
              <Text style={s.bigBtnTitle}>
                {isFuture   ? 'Ирээдүйн өдөр' :
                 isPeriod   ? 'Сарын тэмдэгтэй өдөр!' :
                 hasData    ? 'Тэмдэглэл бий' :
                              'Өнөөдрийн мэдрэмж'}
              </Text>
              <Text style={s.bigBtnSub}>
                {isFuture   ? 'Энэ өдөр ирэхийг хүлээгээрэй 🌙' :
                 hasData    ? summary + '  —  харах / засах' :
                              'Сарын тэмдэг, мэдрэмжээ тэмдэглээрэй →'}
              </Text>
            </View>
            {!isFuture && <Text style={s.bigBtnArrow}>↑</Text>}
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* ─── НЭЭГДСЭН ────────────────────────────────────────────────────────── */}
      {expanded && (
        <View style={s.body}>
          {/* Header */}
          <View style={s.bodyHeader}>
            <View>
              {isFuture && (
                <View style={s.futurePill}>
                  <Text style={s.futurePillTxt}>🔒 Ирээдүйн өдөр</Text>
                </View>
              )}
            </View>
          </View>

          {/* Tabs */}
          <View style={s.tabs}>
            {([
              {k:'period' as const, icon:'🩸', lbl:'Сарын тэмдэг', dot:isPeriod},
              {k:'note'   as const, icon:'💭', lbl:'Тэмдэглэл',
               dot:!!(data.moods.length||data.energy||data.diary.trim())},
            ]).map(({k,icon,lbl,dot})=>(
              <TouchableOpacity key={k}
                style={[s.tab, tab===k && s.tabOn]}
                onPress={()=>setTab(k)} activeOpacity={0.8}
              >
                <Text style={s.tabIcon}>{icon}</Text>
                <Text style={[s.tabLbl, tab===k && s.tabLblOn]}>{lbl}</Text>
                {dot && <View style={[s.tabDot, k==='note'&&{backgroundColor:'#AB47BC'}]}/>}
              </TouchableOpacity>
            ))}
          </View>

          {/* ── PERIOD TAB ── */}
          {tab==='period' && (
            <ScrollView style={s.scroll} contentContainerStyle={s.scrollPad}
              showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

              {/* Toggle — том хэмжээтэй */}
              <TouchableOpacity
                style={[s.periodToggle, isPeriod&&s.periodToggleOn]}
                onPress={()=>guard(onTogglePeriod)} activeOpacity={0.82}
              >
                <Text style={s.periodToggleEmoji}>{isPeriod?'🩸':'🤍'}</Text>
                <View style={{flex:1}}>
                  <Text style={[s.periodToggleTitle, isPeriod&&{color:'white'}]}>
                    {isPeriod?'Тэмдэглэгдсэн! ✓':'Сарын тэмдэгт тэмдэглэх'}
                  </Text>
                  <Text style={[s.periodToggleSub, isPeriod&&{color:'rgba(255,255,255,0.8)'}]}>
                    {isPeriod?'Дахин дарахад цуцлана':'Өнөөдөр сарын тэмдэг чинь ирсэн бол энд дарж бүртгээрэй'}
                  </Text>
                </View>
                <View style={[s.periodToggleCheck, isPeriod&&{backgroundColor:'white'}]}>
                  <Text style={{fontSize:14, color:isPeriod?'#E91E63':'#DDD'}}>{isPeriod?'✓':'○'}</Text>
                </View>
              </TouchableOpacity>

              <SectionHeader emoji="🩸" title="Цус хэр их гарав?" color="#E91E63"/>
              <View style={s.chipRow}>
                {FLOW_OPTS.map(({label,icon})=>(
                  <Chip key={label} icon={icon} label={label} color="#E91E63"
                    selected={data.flow===label}
                    onPress={()=>guard(()=>upd({flow:data.flow===label?null:label}))}
                  />
                ))}
              </View>

              <SectionHeader emoji="🌡️" title="Ямар мэдрэмж байна вэ?" color="#00897B"/>
              <View style={s.chipRow}>
                {SYMPTOM_OPTS.map(({label,icon})=>(
                  <Chip key={label} icon={icon} label={label} color="#00897B"
                    selected={data.symptoms.includes(label)}
                    onPress={()=>guard(()=>tog('symptoms',label))}
                  />
                ))}
              </View>

              <SaveButton onPress={()=>expand(false)}/>
              <View style={{height:40}}/>
            </ScrollView>
          )}

          {/* ── NOTE TAB ── */}
          {tab==='note' && (
            <KeyboardAvoidingView
              style={{flex:1}}
              behavior={Platform.OS==='ios'?'padding':'height'}
              keyboardVerticalOffset={Platform.OS==='ios'?20:0}
            >
              <ScrollView
                ref={scrollRef}
                style={s.scroll}
                contentContainerStyle={[s.scrollPad,{flexGrow:1}]}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="interactive"
              >
                <SectionHeader emoji="💭" title="Өнөөдөр чи юу мэдэрч байна вэ?" color="#AB47BC"/>
                <View style={s.chipRow}>
                  {MOOD_OPTS.map(({label,icon})=>(
                    <Chip key={label} icon={icon} label={label} color="#AB47BC"
                      selected={data.moods.includes(label)}
                      onPress={()=>guard(()=>tog('moods',label))}
                    />
                  ))}
                </View>

                <SectionHeader emoji="⚡" title="Хэр эрч хүчтэй байна вэ?" color="#E8722A"/>
                <View style={s.chipRow}>
                  {ENERGY_OPTS.map(({label,icon})=>(
                    <Chip key={label} icon={icon} label={label} color="#E8722A"
                      selected={data.energy===label}
                      onPress={()=>guard(()=>upd({energy:data.energy===label?null:label}))}
                    />
                  ))}
                </View>

                <SectionHeader emoji="✏️" title="Өдрийн тэмдэглэл" color="#43A047"/>

                {isFuture ? (
                  <View style={s.diaryLocked}>
                    <Text style={{fontSize:32}}>🔒</Text>
                    <Text style={s.diaryLockedTxt}>Ирээдүйн өдөр</Text>
                    <Text style={s.diaryLockedSub}>Тэр өдрийг хүлээгээрэй 🌙</Text>
                  </View>
                ) : (
                  <View style={s.diaryWrap}>
                    <TextInput
                      ref={diaryRef}
                      style={s.diary}
                      placeholder={'Чамд одоо юу мэдрэгдэж байна вэ? \n \nМэдрэмж, бодол, юу болсноо энд бичиж болно шүү (чамаас өөр хүн уншихгүй ээ)...'}
                      placeholderTextColor="#A8D5A2"
                      multiline
                      value={data.diary}
                      onChangeText={txt=>upd({diary:txt})}
                      textAlignVertical="top"
                      scrollEnabled={false}
                      onFocus={()=>{
                        setTimeout(()=>scrollRef.current?.scrollToEnd({animated:true}), 100)
                      }}
                    />
                    {data.diary.trim() && (
                      <View style={s.diaryCharCount}>
                        <Text style={s.diaryCharTxt}>{data.diary.length} тэмдэгт ✓</Text>
                      </View>
                    )}
                  </View>
                )}

                <SaveButton onPress={()=>{ Keyboard.dismiss(); expand(false) }}/>
                {/* Keyboard гарахад хангалттай зай */}
                <View style={{height: kbShowing ? height/2-40 : 60}}/>
              </ScrollView>
            </KeyboardAvoidingView>
          )}

        </View>
      )}
    </Animated.View>
  )
}

// ── Хадгалах товч ────────────────────────────────────────────────────────────
function SaveButton({ onPress }:{ onPress:()=>void }) {
  return (
    <View>
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={sv.btn}>
      <LinearGradient colors={['#81C784','#43A047']} style={sv.grad}
        start={{x:0,y:0}} end={{x:1,y:0}}>
        <Text style={sv.icon}></Text>
        <Text style={sv.txt}>Хадгалах</Text>
      </LinearGradient>
    </TouchableOpacity>
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={sv.btn}>
      <LinearGradient colors={['#FFA726','#F48FB1']} style={sv.grad}
        start={{x:0,y:0}} end={{x:1,y:0}}>
        <Text style={sv.icon}></Text>
        <Text style={sv.txt}>Буцах</Text>
      </LinearGradient>
    </TouchableOpacity>
    </View>
  )
}
const sv = StyleSheet.create({
  btn:  { borderRadius:18, overflow:'hidden', marginTop:20,
    elevation:5, shadowColor:'#43A047',
    shadowOffset:{width:0,height:3}, shadowOpacity:0.3, shadowRadius:8 },
  grad: { flexDirection:'row', alignItems:'center', justifyContent:'center',
    gap:8, paddingVertical:15 },
  icon: { fontSize:20 },
  txt:  { fontSize:16, fontWeight:'900', color:'white', letterSpacing:0.5 },
})

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  card: { position:'absolute', bottom:0, left:0, right:0,
    backgroundColor:'#FAFAFA', borderTopLeftRadius:30, borderTopRightRadius:30,
    elevation:30, shadowColor:'#000', shadowOffset:{width:0,height:-6},
    shadowOpacity:0.14, shadowRadius:22, zIndex:50, overflow:'hidden' },

  // Handle
  handleZone: { alignItems:'center', paddingTop:10, paddingBottom:4 },
  handleBar:  { width:42, height:5, borderRadius:3, backgroundColor:'#E0E0E0' },

  // ── Хаагдсан
  closedArea:    { paddingHorizontal:16, paddingBottom:12 },
  closedTopRow:  { flexDirection:'row', alignItems:'center',
    justifyContent:'space-between', marginBottom:10 },
  closedDate:    { fontSize:20, fontWeight:'900', color:'#1A1A1A' },
  closedDow:     { fontSize:11, color:'#BBB', fontWeight:'600', marginTop:1 },
  summaryBubble: { backgroundColor:'white', borderRadius:20, paddingHorizontal:12,
    paddingVertical:6, elevation:2, shadowColor:'#000',
    shadowOffset:{width:0,height:1}, shadowOpacity:0.08, shadowRadius:4 },
  summaryText:   { fontSize:18, letterSpacing:2 },

  // ── Том товч
  bigBtn:        { borderRadius:20, overflow:'hidden',
    elevation:8, shadowColor:'#FF6B9D',
    shadowOffset:{width:0,height:4}, shadowOpacity:0.32, shadowRadius:12 },
  bigBtnGrad:    { flexDirection:'row', alignItems:'center',
    paddingVertical:15, paddingHorizontal:14, gap:12 },
  bigBtnIconCircle:{ width:44, height:44, borderRadius:22,
    backgroundColor:'rgba(255,255,255,0.25)',
    alignItems:'center', justifyContent:'center' },
  bigBtnIconText:{ fontSize:22 },
  bigBtnContent: { flex:1 },
  bigBtnTitle:   { fontSize:15, fontWeight:'900', color:'white', marginBottom:2 },
  bigBtnSub:     { fontSize:11, color:'rgba(255,255,255,0.85)', fontWeight:'600' },
  bigBtnArrow:   { fontSize:20, color:'white', fontWeight:'900', opacity:0.9 },

  // ── Нээгдсэн
  body:          { flex:1 },
  bodyHeader:    { flexDirection:'row', alignItems:'flex-start',
    justifyContent:'space-between', paddingHorizontal:18, paddingBottom:8 },
  bodyDate:      { fontSize:16, fontWeight:'900', color:'#222' },
  futurePill:    { backgroundColor:'#FFE0E0', borderRadius:8, marginTop:4,
    paddingHorizontal:8, paddingVertical:3, alignSelf:'flex-start' },
  futurePillTxt: { fontSize:11, color:'#EF5350', fontWeight:'700' },
  closeX:        { width:34, height:34, borderRadius:17,
    backgroundColor:'#F0F0F0', alignItems:'center', justifyContent:'center' },
  closeXTxt:     { fontSize:15, color:'#888', fontWeight:'800' },

  // Tabs
  tabs:    { flexDirection:'row', marginHorizontal:16, marginBottom:8,
    backgroundColor:'#EFEFEF', borderRadius:16, padding:4 },
  tab:     { flex:1, flexDirection:'row', alignItems:'center',
    justifyContent:'center', gap:5, paddingVertical:10, borderRadius:12 },
  tabOn:   { backgroundColor:'white', elevation:3,
    shadowColor:'#000', shadowOffset:{width:0,height:1},
    shadowOpacity:0.1, shadowRadius:4 },
  tabIcon: { fontSize:16 },
  tabLbl:  { fontSize:13, fontWeight:'700', color:'#BBB' },
  tabLblOn:{ color:'#333' },
  tabDot:  { width:7, height:7, borderRadius:4,
    backgroundColor:'#E91E63', marginLeft:3 },

  // Scroll
  scroll:    { flex:1 },
  scrollPad: { paddingHorizontal:16, paddingTop:2 },
  chipRow:   { flexDirection:'row', flexWrap:'wrap', marginHorizontal:-3, marginBottom:4 },

  // Period toggle
  periodToggle:      { flexDirection:'row', alignItems:'center', gap:12,
    backgroundColor:'white', borderRadius:20, borderWidth:2,
    borderColor:'#FFB3C1', padding:14, marginTop:4, marginBottom:4,
    elevation:2, shadowColor:'#E91E63', shadowOffset:{width:0,height:2},
    shadowOpacity:0.12, shadowRadius:6 },
  periodToggleOn:    { backgroundColor:'#F48FB1', borderColor:'#E91E63' },
  periodToggleEmoji: { fontSize:28 },
  periodToggleTitle: { fontSize:14, fontWeight:'900', color:'#E91E63', marginBottom:2 },
  periodToggleSub:   { fontSize:11, color:'#E91E6399', fontWeight:'600' },
  periodToggleCheck: { width:30, height:30, borderRadius:15,
    borderWidth:2, borderColor:'#F48FB1',
    alignItems:'center', justifyContent:'center' },

  // Diary
  diaryWrap:     { backgroundColor:'white', borderRadius:18, borderWidth:1.5,
    borderColor:'#C8E6C9', overflow:'hidden', marginTop:2,
    elevation:2, shadowColor:'#43A047', shadowOffset:{width:0,height:2},
    shadowOpacity:0.1, shadowRadius:6 },
  diary:         { padding:14, fontSize:14, color:'#2C4A1E',
    minHeight:130, lineHeight:22, textAlignVertical:'top' },
  diaryCharCount:{ paddingHorizontal:14, paddingBottom:10, alignItems:'flex-end' },
  diaryCharTxt:  { fontSize:11, color:'#81C784', fontWeight:'700' },
  diaryLocked:   { backgroundColor:'#FFF3E0', borderRadius:18, padding:24,
    alignItems:'center', gap:8, marginTop:4 },
  diaryLockedTxt:{ fontSize:16, fontWeight:'900', color:'#FF8F00' },
  diaryLockedSub:{ fontSize:12, color:'#FFA726', fontWeight:'600' },
})
