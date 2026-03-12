/**
 * app/(home)/index.tsx
 * • Wheel: бүтэн тойрог, drag-ээр эргэдэг, өдөр сонгодог
 * • Хагас тойрог хэлбэртэй алтан хуанли товч
 * • InfoCard: 2 товч, keyboard-safe
 * • CalendarModal: сар сараар, тэмдэглэлтэй өдрүүд
 */
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  Dimensions, Animated, PanResponder, Alert,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useTheme, MASCOTS } from '../../context/ThemeContext'
import { getDb } from '../../lib/db'
import InfoCard, { INFOCARD_CLOSED, DayData, emptyDay } from '../components/InfoCard'
import CalendarModal from '../components/CalendarModal'
import ThemeSceneBg from '../components/ThemeSceneBg'

const { width, height } = Dimensions.get('window')

const TODAY      = new Date()
const THIS_MONTH = TODAY.getMonth() + 1
const THIS_YEAR  = TODAY.getFullYear()
const THIS_DAY   = TODAY.getDate()

const CARD_W = 100
const CARD_H = 58

// ── CloudCard ─────────────────────────────────────────────────────────────────
function CloudCard({
  day, angleDeg, radius, wheelAnimDeg,
  isPeriod, isPredicted, isPredictedActive,
  isToday, isSelected, hasNote, month, onPress, theme,
}: {
  day:number; angleDeg:number; radius:number
  wheelAnimDeg: Animated.Value
  isPeriod:boolean; isPredicted:boolean; isPredictedActive:boolean
  isToday:boolean; isSelected:boolean; hasNote:boolean
  month:number
  onPress:()=>void; theme:any
}) {
  const rad  = (angleDeg * Math.PI) / 180
  const dist = radius - 10
  const x    = dist * Math.cos(rad)
  const y    = dist * Math.sin(rad)

  const counterRot = Animated.multiply(wheelAnimDeg, -1)
  const rotateDeg  = counterRot.interpolate({
    inputRange:  [-14400, 14400],
    outputRange: ['-14400deg','14400deg'],
  })

  const bg     = isPeriod          ? theme.periodFill
               : isPredictedActive ? '#F48FB1'
               : isPredicted       ? '#FCE4EC'
               : isToday           ? theme.todayFill
               : hasNote           ? 'rgba(232,245,233,0.95)'
               : 'rgba(255,255,255,0.92)'
  const border = isPeriod          ? theme.periodBorder
               : isPredictedActive ? '#E91E63'
               : isPredicted       ? '#F48FB1'
               : isToday           ? theme.todayBorder
               : hasNote           ? '#81C784'
               : 'rgba(244,143,177,0.35)'
  const txtC   = (isPeriod||isPredictedActive) ? 'white'
               : isPredicted ? '#C2185B'
               : isToday     ? 'white'
               : hasNote     ? '#2E7D32' : theme.periodBorder

  return (
    <Animated.View style={{
      position:'absolute',
      left: radius + x - CARD_W/2,
      top:  radius + y - CARD_H/2,
      transform:[{rotate:rotateDeg}],
      zIndex: isSelected ? 20 : 10,
    }}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.75}
        style={[cld.card,{
          backgroundColor:bg, borderColor:border,
          borderWidth: isSelected ? 2.8 : 1.8,
          shadowColor: border,
          shadowOpacity: isSelected ? 0.35 : 0.2,
          shadowRadius: isSelected ? 12 : 8,
        }]}
      >
        <View style={[cld.bump1,{backgroundColor:bg,borderColor:border,borderWidth:isSelected?2.8:1.8}]}/>
        <View style={[cld.bump2,{backgroundColor:bg,borderColor:border,borderWidth:isSelected?2.8:1.8}]}/>
        <Text style={[cld.dayTxt,{color:txtC}]}>{String(day).padStart(2,'0')}</Text>
        {hasNote && !isPeriod && !isToday
          ? <Text style={cld.noteDot}>●</Text>
          : <Text style={[cld.monTxt,{color:txtC+'BB'}]}>{month}/{day}</Text>}
      </TouchableOpacity>
    </Animated.View>
  )
}

const cld = StyleSheet.create({
  card:    { width:CARD_W,height:CARD_H,borderRadius:30,justifyContent:'center',
    alignItems:'center',elevation:6,shadowOffset:{width:0,height:3},
    shadowOpacity:0.2,shadowRadius:8,overflow:'visible' },
  bump1:   { position:'absolute',width:28,height:28,borderRadius:14,top:-12,left:13 },
  bump2:   { position:'absolute',width:22,height:22,borderRadius:11,top:-8,left:40 },
  dayTxt:  { fontSize:22,fontWeight:'900',lineHeight:24,zIndex:2 },
  monTxt:  { fontSize:11,fontWeight:'700',zIndex:2 },
  noteDot: { fontSize:9,color:'#43A047',zIndex:2 },
})

// ── mKey helper ───────────────────────────────────────────────────────────────
const mKey = (y:number,m:number) => `${y}-${m}`

// ── MAIN ─────────────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const { userId, mascot, theme } = useTheme()
  const mascotEmoji = MASCOTS[mascot]?.emoji ?? '🐼'

  const [viewYear,  setViewYear]  = useState(THIS_YEAR)
  const [viewMonth, setViewMonth] = useState(THIS_MONTH)

  const [allPeriod, setAllPeriod] = useState<Record<string,number[]>>({})
  const [allData,   setAllData]   = useState<Record<string,Record<number,DayData>>>({})
  const [cycleDays, setCycleDays] = useState(28)
  const [lastStart, setLastStart] = useState<{month:number;day:number}|null>(null)
  const [selDay,    setSelDay]    = useState(THIS_DAY)
  const [calVis,    setCalVis]    = useState(false)

  // Wheel — нэг "universal" DEG_PER_DAY ашиглана (31 өдөртэй сарын хувь)
  // Энэ нь бүх сарт ижил мэдрэмж өгнө
  const DEG_PER_DAY = 360 / 12   // 12 өдөр тойрогт → 30° зай
  const WHEEL_SIZE  = height * 0.52
  const RADIUS      = WHEEL_SIZE / 2
  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate()

  // Абсолют өдрийн индекс — Date объект ашилглан хялбар тооцоолно
  const BASE_DATE  = new Date(2020, 0, 1).getTime()
  const MS_PER_DAY = 86400000

  const absIndex = (d:number, m:number, y:number) => {
    const ms = new Date(y, m-1, d).getTime() - BASE_DATE
    return Math.round(ms / MS_PER_DAY)
  }

  const dateFromAbs = (idx: number): {y:number; m:number; d:number} => {
    const date = new Date(BASE_DATE + idx * MS_PER_DAY)
    return { y: date.getFullYear(), m: date.getMonth()+1, d: date.getDate() }
  }

  const initIdx  = absIndex(selDay, viewMonth, viewYear)
  const initDeg = -initIdx * DEG_PER_DAY
  const degAV   = useRef(new Animated.Value(initDeg)).current
  const rotRef  = useRef(initDeg)

  // ── DB ────────────────────────────────────────────────────────────────────
  useEffect(()=>{
    const load = async (uid:string)=>{
      try{
        const db = await getDb()
        const p  = await db.getFirstAsync<{
          last_start_month:number; last_start_day:number;
          last_duration:number; cycle_days:number;
        }>('SELECT * FROM period_profile WHERE user_id=?',[uid])
        if(!p) return
        if(p.cycle_days)    setCycleDays(p.cycle_days)
        if(p.last_duration) setLastDuration(p.last_duration)
        if(p.last_start_month && p.last_start_day){
          setLastStart({month:p.last_start_month, day:p.last_start_day})
          const k    = mKey(THIS_YEAR, p.last_start_month)
          const days = Array.from({length:p.last_duration||5},(_,i)=>p.last_start_day+i)
            .filter(d=>d>=1&&d<=new Date(THIS_YEAR,p.last_start_month,0).getDate())
          setAllPeriod(prev=>({...prev,[k]:days}))
        }
      }catch{}
    }
    if(userId) load(userId)
    else setTimeout(async()=>{
      try{
        const db=await getDb()
        const u=await db.getFirstAsync<{id:string}>('SELECT id FROM user ORDER BY created_at DESC LIMIT 1')
        if(u) load(u.id)
      }catch{}
    },400)
  },[userId])

  // ── Дараагийн period тааглал ─────────────────────────────────────────────
  // period_profile-с lastStart + cycleDays + lastDuration уншина
  const [lastDuration, setLastDuration] = useState(5)

  // predictedPeriods: ирэх 6 сарын тааглал
  // Record<"YYYY-M", number[]>
  const predictedPeriods = useMemo(()=>{
    if(!lastStart) return {} as Record<string,number[]>
    const result: Record<string,number[]> = {}
    // Сүүлийн эхлэх огноог base болгоно
    let base = new Date(THIS_YEAR, lastStart.month-1, lastStart.day)
    // Хэрэв base өнгөрсөн бол cycle нэмэн одоогийн/ирэх cycle-г ол
    while(base.getTime() + cycleDays*86400000 < TODAY.getTime()) {
      base = new Date(base.getTime() + cycleDays*86400000)
    }
    // Ирэх 6 cycle-г тооцоолно
    for(let c2=0; c2<6; c2++){
      const start = new Date(base.getTime() + c2*cycleDays*86400000)
      for(let d2=0; d2<lastDuration; d2++){
        const day  = new Date(start.getTime() + d2*86400000)
        const k    = mKey(day.getFullYear(), day.getMonth()+1)
        if(!result[k]) result[k] = []
        result[k].push(day.getDate())
      }
    }
    return result
  },[lastStart, cycleDays, lastDuration])

  const nextDays = useMemo(()=>{
    if(!lastStart) return Math.max(0, cycleDays - THIS_DAY)
    // predictedPeriods-с хамгийн ойр ирэх өдрийг ол
    const todayMs = TODAY.getTime()
    let minDiff = Infinity
    Object.values(predictedPeriods).forEach(days => {
      // predictedPeriods дахь key-ээр давтахгүй, шууд flat хийнэ
    })
    // Дараагийн ирэх эхлэлийн өдрийг ол
    let base = new Date(THIS_YEAR, lastStart.month - 1, lastStart.day)
    // Хэрэв lastStart нь өнгөрсөн жилийн бол одоогийн жил руу авч ир
    if(base.getTime() < new Date(THIS_YEAR - 1, 0, 1).getTime())
      base = new Date(THIS_YEAR, lastStart.month - 1, lastStart.day)
    // Cycle нэмэн ирэх/одоогийн cycle-г ол
    while(base.getTime() < todayMs)
      base = new Date(base.getTime() + cycleDays * 86400000)
    return Math.max(0, Math.ceil((base.getTime() - todayMs) / 86400000))
  },[lastStart, cycleDays, predictedPeriods])

  // ── Snap ──────────────────────────────────────────────────────────────────
  const snapToAbsIdx = useCallback((idx: number) => {
    const snapped = -idx * DEG_PER_DAY
    rotRef.current = snapped
    Animated.spring(degAV,{toValue:snapped,useNativeDriver:false,friction:7,tension:55}).start()
    const {y,m,d} = dateFromAbs(Math.max(0,idx))
    setViewYear(y); setViewMonth(m); setSelDay(d)
  },[DEG_PER_DAY])

  const snapToDay = useCallback((day:number)=>{
    const idx = absIndex(day, viewMonth, viewYear)
    snapToAbsIdx(idx)
  },[viewMonth, viewYear, snapToAbsIdx])

  // ── Pan ───────────────────────────────────────────────────────────────────
  const snapRef = useRef(snapToAbsIdx)
  useEffect(()=>{ snapRef.current = snapToAbsIdx },[snapToAbsIdx])

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: ()=>true,
    onMoveShouldSetPanResponder:  ()=>true,
    onPanResponderMove: (_,g)=>{
      // Баруун талын wheel: bosoo drag (dy) голлон эргүүлнэ
      // 60px гүйлгэхэд 1 өдөр (30°) шилжинэ
      const delta = (-g.dy + g.dx*0.3) * (DEG_PER_DAY / 60)
      degAV.setValue(rotRef.current + delta)
    },
    onPanResponderRelease: (_,g)=>{
      const delta = (-g.dy + g.dx*0.3) * (DEG_PER_DAY / 60)
      const raw   = rotRef.current + delta
      const idx   = Math.max(0, Math.round(-raw / DEG_PER_DAY))
      snapRef.current(idx)
    },
  })).current

  const wheelRotDeg = degAV.interpolate({
    inputRange:  [-14400,14400],
    outputRange: ['-14400deg','14400deg'],
  })

  // ── Period toggle ─────────────────────────────────────────────────────────
  const curKey     = mKey(viewYear, viewMonth)
  const periodDays = allPeriod[curKey] ?? []

  const togglePeriod = useCallback(()=>{
    setAllPeriod(prev=>{
      const cur  = prev[curKey] ?? []
      const next = cur.includes(selDay)
        ? cur.filter(d=>d!==selDay)
        : [...cur,selDay].sort((a,b)=>a-b)
      return {...prev,[curKey]:next}
    })
  },[curKey,selDay])

  // ── Day data ──────────────────────────────────────────────────────────────
  const updateDayData = useCallback((day:number, patch:Partial<DayData>)=>{
    setAllData(prev=>{
      const mData = prev[curKey] ?? {}
      const dData = mData[day]  ?? emptyDay()
      return {...prev,[curKey]:{...mData,[day]:{...dData,...patch}}}
    })
  },[curKey])

  const curMonthData = allData[curKey] ?? {}
  const hasNote = (d:number)=>{
    const dd = curMonthData[d]
    return !!(dd?.diary.trim()||dd?.moods.length||dd?.symptoms.length||dd?.flow||dd?.energy)
  }

  return (
    <View style={s.container}>
      <ThemeSceneBg/>

      {/* ── Топ мэдээлэл ── */}
      <View style={s.top}>

        {/* Зүүн: mascot + progress + хуанли товч */}
        <View style={s.topLeft}>
          <Text style={s.mascotEmoji}>{mascotEmoji}</Text>
          {[['♡','72%',theme.periodFill],['☆','48%','#FFD54F']].map(([ic,w,cl])=>(
            <View key={ic as string} style={s.bar}>
              <Text style={s.barIc}>{ic}</Text>
              <View style={s.barBg}>
                <View style={[s.barFill,{width:w as any,backgroundColor:cl as string}]}/>
              </View>
            </View>
          ))}
          {/* Хуанли товч — mascot-ийн доор */}
          <TouchableOpacity onPress={()=>setCalVis(true)} activeOpacity={0.8} style={s.calBtn}>
            <LinearGradient colors={['#FFE566','#FF9500']} style={s.calBtnGrad}>
              <Text style={s.calBtnIcon}>🗓</Text>
              <Text style={s.calBtnTxt}>Хуанли</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Баруун: ирэх огноо карт */}
        <View style={s.topRight}>
          <LinearGradient
            colors={[theme.periodFill+'EE', theme.periodBorder+'CC']}
            style={s.nextCard}
          >
            <Text style={s.nextCardIcon}>🩸</Text>
            <View>
              <Text style={s.nextCardNum}>{nextDays}</Text>
              <Text style={s.nextCardLbl}>{'өдрийн\nдараа'}</Text>
            </View>
          </LinearGradient>
        </View>

      </View>

      {/* ── Wheel: баруун тал, хагас тойрог харагдана ── */}
      <View
        style={[s.wheelOuter,{
          width:  WHEEL_SIZE,
          height: WHEEL_SIZE,
          // Баруун ирмэгт тулгана: зөвхөн зүүн хагас (180°) нуугдана
          right:  -(WHEEL_SIZE / 2),  // яг хагасыг нуух
          bottom: INFOCARD_CLOSED - 20,
        }]}
        {...panResponder.panHandlers}
      >
        <Animated.View style={[
          s.wheelInner,
          {width:WHEEL_SIZE,height:WHEEL_SIZE,transform:[{rotate:wheelRotDeg}]},
        ]}>
          <View style={[s.ring,{width:WHEEL_SIZE,height:WHEEL_SIZE,borderRadius:RADIUS}]}/>
          {Array.from({length:12},(_,i)=>{
            const offset  = i
            const absI    = absIndex(selDay, viewMonth, viewYear) + offset
            const {y:cy, m:cm, d:cd} = dateFromAbs(Math.max(0, absI))
            const cmData  = allData[mKey(cy,cm)] ?? {}
            const cmPer   = allPeriod[mKey(cy,cm)] ?? []
            const cmPred  = predictedPeriods[mKey(cy,cm)] ?? []
            const noteChk = (dd_:any) => !!(dd_?.diary?.trim()||dd_?.moods?.length||dd_?.symptoms?.length||dd_?.flow||dd_?.energy)
            // Тааглалтай + бодит period давхцвал бодит нь давна
            const isRealPeriod = cmPer.includes(cd)
            const isPred       = !isRealPeriod && cmPred.includes(cd)
            // isPredictedActive: тааглалын эхний өдөр (тод ягаан)
            const isPredAct    = isPred && cmPred.indexOf(cd)===0
            return (
              <CloudCard
                key={absI}
                day={cd}
                month={cm}
                angleDeg={offset * DEG_PER_DAY}
                radius={RADIUS}
                wheelAnimDeg={degAV}
                isPeriod={isRealPeriod}
                isPredicted={isPred}
                isPredictedActive={false}
                isToday={cd===THIS_DAY && cm===THIS_MONTH && cy===THIS_YEAR}
                isSelected={cd===selDay && cm===viewMonth && cy===viewYear}
                hasNote={noteChk(cmData[cd])}
                onPress={()=>{
                  const cellDate  = new Date(cy, cm-1, cd)
                  const todayDate = new Date(THIS_YEAR, THIS_MONTH-1, THIS_DAY)
                  if(cellDate > todayDate) {
                    Alert.alert(
                      '🌸 Ирээдүйн өдөр',
                      'Энэ өдөр ирээгүй байна! Тэмдэглэл оруулахын тулд тэр өдрийг хүлээгээрэй 🐱',
                      [{text:'Ойлголоо', style:'cancel'}]
                    )
                    return
                  }
                  setViewYear(cy); setViewMonth(cm); snapToDay(cd)
                }}
                theme={theme}
              />
            )
          })}
        </Animated.View>
      </View>



      {/* ── InfoCard ── */}
      <InfoCard
        day={selDay}
        month={viewMonth}
        year={viewYear}
        periodDays={periodDays}
        cycleDays={cycleDays}
        onTogglePeriod={togglePeriod}
        allData={curMonthData}
        onUpdateData={updateDayData}
      />

      {/* ── CalendarModal ── */}
      <CalendarModal
        vis={calVis}
        onClose={()=>setCalVis(false)}
        yearData={allData}
        periodDays={allPeriod}
        predictedPeriods={predictedPeriods}
        onSelectDay={(y,m,d)=>{
          setViewYear(y); setViewMonth(m); setSelDay(d)
          setCalVis(false)
        }}
        todayYear={THIS_YEAR}
        todayMonth={THIS_MONTH}
        todayDay={THIS_DAY}
      />
    </View>
  )
}

const s = StyleSheet.create({
  container:   { flex:1, overflow:'hidden' },

  // ── Топ ──────────────────────────────────────────────────────────────────
  top:         { flexDirection:'row', justifyContent:'space-between',
    alignItems:'flex-start', paddingHorizontal:18, paddingTop:52, zIndex:30 },
  topLeft:     { alignItems:'flex-start', gap:6 },
  topRight:    { alignItems:'flex-end', gap:0 },

  // Mascot
  mascotEmoji: { fontSize:52, lineHeight:60 },
  bar:         { flexDirection:'row', alignItems:'center', gap:6 },
  barIc:       { fontSize:12, color:'#888', width:14 },
  barBg:       { width:64, height:6, borderRadius:3,
    backgroundColor:'rgba(0,0,0,0.08)', overflow:'hidden' },
  barFill:     { height:'100%', borderRadius:3 },

  // Ирэх огноо карт
  nextCard:    { borderRadius:20, padding:14, paddingHorizontal:16,
    flexDirection:'row', alignItems:'center', gap:10,
    elevation:6, shadowColor:'#EC407A',
    shadowOffset:{width:0,height:3}, shadowOpacity:0.25, shadowRadius:10 },
  nextCardIcon:{ fontSize:28 },
  nextCardNum: { fontSize:30, fontWeight:'900', color:'white', lineHeight:32 },
  nextCardLbl: { fontSize:12, fontWeight:'700', color:'rgba(255,255,255,0.85)',
    lineHeight:16 },

  // ── Хуанли товч ──────────────────────────────────────────────────────────
  calBtn:     { borderRadius:16, overflow:'hidden', marginTop:4,
    elevation:4, shadowColor:'#E8A000',
    shadowOffset:{width:0,height:2}, shadowOpacity:0.35, shadowRadius:6 },
  calBtnGrad: { flexDirection:'row', alignItems:'center', gap:6,
    paddingHorizontal:12, paddingVertical:8 },
  calBtnIcon: { fontSize:18 },
  calBtnTxt:  { fontSize:12, fontWeight:'900', color:'#5A3000' },

  // ── Wheel ─────────────────────────────────────────────────────────────────
  wheelOuter:  { position:'absolute', zIndex:10 },
  wheelInner:  { justifyContent:'center', alignItems:'center' },
  ring:        { position:'absolute', borderWidth:1.5,
    borderColor:'rgba(244,143,177,0.18)', backgroundColor:'transparent' },
})
