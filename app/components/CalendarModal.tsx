/**
 * CalendarModal.tsx
 * • Бүтэн дэлгэц modal, доороос дээш гарна
 * • ← Буцах товч
 * • Сар сараар гүйлгэдэг (12+ сар, хязгааргүй)
 * • Тэмдэглэлтэй өдрүүд: ногоон + emoji
 * • Сарын тэмдэгтэй өдрүүд: ягаан
 * • Өдөр дарахад DayDetail sheet
 */
import React, { useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  Modal, ScrollView, Dimensions, Alert,
} from 'react-native'
import { useTheme } from './../../context/ThemeContext'
import { DayData, daySummaryEmojis } from './InfoCard'

const { width, height } = Dimensions.get('window')
const CELL = (width - 48) / 7

const MONTH_NAMES = [
  'Нэгдүгээр','Хоёрдугаар','Гуравдугаар','Дөрөвдүгээр',
  'Тавдугаар','Зургадугаар','Долдугаар','Наймдугаар',
  'Есдүгээр','Аравдугаар','Арван нэгдүгээр','Арван хоёрдугаар',
]
const DOW    = ['Да','Мя','Лх','Пү','Ба','Бя','Ня']
const DOW_MN = ['Ня','Да','Мя','Лх','Пү','Ба','Бя']

function mKey(y:number,m:number){ return `${y}-${m}` }

interface Props {
  vis:              boolean
  onClose:          () => void
  yearData:         Record<string, Record<number, DayData>>
  periodDays:       Record<string, number[]>
  predictedPeriods: Record<string, number[]>
  onSelectDay:      (y:number, m:number, d:number) => void
  todayYear:        number
  todayMonth:       number
  todayDay:         number
}

// ── DayDetail ─────────────────────────────────────────────────────────────────
function DayDetail({ year, month, day, data, isPeriod, isPredicted, onClose, theme }:{
  year:number; month:number; day:number
  data:DayData|null; isPeriod:boolean; isPredicted:boolean
  onClose:()=>void; theme:any
}) {
  const dow    = DOW_MN[new Date(year,month-1,day).getDay()]
  const hasData= data && (data.diary.trim()||data.moods.length||data.symptoms.length||data.flow||data.energy)

  return (
    <View style={dd.sheet}>
      <View style={dd.header}>
        <TouchableOpacity onPress={onClose} style={dd.back}>
          <Text style={dd.backTxt}>← Буцах</Text>
        </TouchableOpacity>
        <Text style={dd.title}>{month}/{day} • {dow}</Text>
        <View style={{width:70}}/>
      </View>

      <ScrollView style={dd.scroll} showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom:40}}>

        {isPeriod && (
          <View style={[dd.badge,{backgroundColor:theme.periodFill+'30',borderColor:theme.periodBorder}]}>
            <Text style={[dd.badgeTxt,{color:theme.periodBorder}]}>🩸 Сарын тэмдэгт тэмдэглэгдсэн</Text>
          </View>
        )}
        {!isPeriod && isPredicted && (
          <View style={[dd.badge,{backgroundColor:'#FCE4EC',borderColor:'#F48FB1'}]}>
            <Text style={[dd.badgeTxt,{color:'#C2185B'}]}>🔮 Тааглалт: сарын тэмдэг ирж болзошгүй</Text>
          </View>
        )}

        {hasData ? (
          <>
            <View style={dd.summaryRow}>
              <Text style={dd.summaryEmoji}>{daySummaryEmojis(data!)}</Text>
            </View>

            {data!.flow && (
              <View style={dd.item}>
                <Text style={dd.itemIcon}>🩸</Text>
                <View>
                  <Text style={dd.itemLbl}>Цус гадагшлах</Text>
                  <Text style={dd.itemVal}>{data!.flow}</Text>
                </View>
              </View>
            )}

            {data!.energy && (
              <View style={dd.item}>
                <Text style={dd.itemIcon}>⚡</Text>
                <View>
                  <Text style={dd.itemLbl}>Эрч хүч</Text>
                  <Text style={dd.itemVal}>{data!.energy}</Text>
                </View>
              </View>
            )}

            {data!.symptoms.length > 0 && (
              <View style={dd.item}>
                <Text style={dd.itemIcon}>🌡️</Text>
                <View style={{flex:1}}>
                  <Text style={dd.itemLbl}>Шинж тэмдэг</Text>
                  <View style={dd.tags}>
                    {data!.symptoms.map(s=>(
                      <View key={s} style={dd.tag}>
                        <Text style={dd.tagTxt}>{s}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            )}

            {data!.moods.length > 0 && (
              <View style={dd.item}>
                <Text style={dd.itemIcon}>💭</Text>
                <View style={{flex:1}}>
                  <Text style={dd.itemLbl}>Сэтгэл санаа</Text>
                  <View style={dd.tags}>
                    {data!.moods.map(m=>(
                      <View key={m} style={[dd.tag,{backgroundColor:'#FFF0F5',borderColor:'#F48FB1'}]}>
                        <Text style={[dd.tagTxt,{color:'#C2185B'}]}>{m}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            )}

            {data!.diary.trim() && (
              <View style={dd.diaryBox}>
                <Text style={dd.diaryIcon}>✏️ Өдрийн тэмдэглэл</Text>
                <Text style={dd.diaryTxt}>{data!.diary}</Text>
              </View>
            )}
          </>
        ) : (
          <View style={dd.empty}>
            <Text style={dd.emptyIcon}>🌿</Text>
            <Text style={dd.emptyTxt}>Энэ өдрийн тэмдэглэл байхгүй байна</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const dd = StyleSheet.create({
  sheet:       { flex:1, backgroundColor:'white' },
  header:      { flexDirection:'row', alignItems:'center', justifyContent:'space-between',
    paddingTop:20, paddingHorizontal:20, paddingBottom:14,
    borderBottomWidth:1, borderBottomColor:'#F5F5F5' },
  back:        { width:70 },
  backTxt:     { fontSize:15, color:'#EC407A', fontWeight:'700' },
  title:       { fontSize:17, fontWeight:'900', color:'#1A1A1A' },
  scroll:      { flex:1, paddingHorizontal:20, paddingTop:16 },
  badge:       { borderRadius:14, padding:12, borderWidth:1.5, marginBottom:16 },
  badgeTxt:    { fontSize:14, fontWeight:'700' },
  summaryRow:  { alignItems:'center', marginBottom:20 },
  summaryEmoji:{ fontSize:32, letterSpacing:4 },
  item:        { flexDirection:'row', gap:14, marginBottom:18, alignItems:'flex-start' },
  itemIcon:    { fontSize:24, width:32, textAlign:'center' },
  itemLbl:     { fontSize:12, fontWeight:'600', color:'#AAA', marginBottom:4 },
  itemVal:     { fontSize:16, fontWeight:'800', color:'#333' },
  tags:        { flexDirection:'row', flexWrap:'wrap', gap:6, marginTop:4 },
  tag:         { paddingHorizontal:10, paddingVertical:5, borderRadius:999,
    backgroundColor:'#E8F5E9', borderWidth:1.5, borderColor:'#81C784' },
  tagTxt:      { fontSize:12, fontWeight:'700', color:'#2E7D32' },
  diaryBox:    { backgroundColor:'rgba(240,255,244,0.9)', borderRadius:16,
    borderWidth:1.5, borderColor:'rgba(139,195,74,0.4)', padding:16 },
  diaryIcon:   { fontSize:13, fontWeight:'800', color:'#43A047', marginBottom:8 },
  diaryTxt:    { fontSize:15, color:'#2C4A1E', lineHeight:24 },
  empty:       { alignItems:'center', paddingTop:60, gap:12 },
  emptyIcon:   { fontSize:48 },
  emptyTxt:    { fontSize:15, color:'#AAA', fontWeight:'600', textAlign:'center' },
})

// ── MAIN ─────────────────────────────────────────────────────────────────────
export default function CalendarModal({
  vis, onClose, yearData, periodDays, predictedPeriods, onSelectDay,
  todayYear, todayMonth, todayDay,
}: Props) {
  const { theme } = useTheme()
  const [viewYear,  setViewYear]  = useState(todayYear)
  const [viewMonth, setViewMonth] = useState(todayMonth)
  const [detail,    setDetail]    = useState<{y:number;m:number;d:number}|null>(null)

  // Modal нээгдэх бүрт өнөөдрийн сар руу reset
  React.useEffect(()=>{
    if(vis){ setViewYear(todayYear); setViewMonth(todayMonth); setDetail(null) }
  },[vis])

  const goMonth = (delta:number) => {
    let m=viewMonth+delta, y=viewYear
    if(m>12){m=1;y++} else if(m<1){m=12;y--}
    setViewYear(y); setViewMonth(m)
  }

  const key          = mKey(viewYear,viewMonth)
  const mData        = yearData[key]         ?? {}
  const mPeriod      = periodDays[key]       ?? []
  const mPred        = predictedPeriods[key] ?? []
  const firstDow     = new Date(viewYear,viewMonth-1,1).getDay()
  const daysInMonth  = new Date(viewYear,viewMonth,0).getDate()
  const offset       = (firstDow+6)%7   // Mon-first

  const isToday = (d:number) =>
    d===todayDay && viewMonth===todayMonth && viewYear===todayYear

  const hasNote = (d:number) => {
    const dd = mData[d]
    return !!(dd?.diary.trim()||dd?.moods.length||dd?.symptoms.length||dd?.flow||dd?.energy)
  }

  const cells:(number|null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({length:daysInMonth},(_,i)=>i+1),
  ]
  while(cells.length%7!==0) cells.push(null)

  return (
    <Modal visible={vis} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.overlay}>
        <View style={s.sheet}>

          {/* DayDetail overlay */}
          {detail && (
            <View style={StyleSheet.absoluteFill}>
              <DayDetail
                year={detail.y} month={detail.m} day={detail.d}
                data={yearData[mKey(detail.y,detail.m)]?.[detail.d] ?? null}
                isPeriod={(periodDays[mKey(detail.y,detail.m)]??[]).includes(detail.d)}
                isPredicted={(predictedPeriods[mKey(detail.y,detail.m)]??[]).includes(detail.d)}
                theme={theme}
                onClose={()=>setDetail(null)}
              />
            </View>
          )}

          {/* Хуанли */}
          {!detail && (
            <>
              {/* Header */}
              <View style={s.header}>
                <TouchableOpacity onPress={onClose} style={s.backBtn}>
                  <Text style={s.backTxt}>← Буцах</Text>
                </TouchableOpacity>
                <Text style={s.headerTitle}>📅 Хуанли</Text>
                <View style={{width:70}}/>
              </View>

              {/* Сар шилжих */}
              <View style={s.nav}>
                <TouchableOpacity onPress={()=>goMonth(-1)} style={s.navBtn}>
                  <Text style={s.navArrow}>‹</Text>
                </TouchableOpacity>
                <Text style={s.monthTitle}>
                  {viewYear} • {MONTH_NAMES[viewMonth-1]} сар
                </Text>
                <TouchableOpacity onPress={()=>goMonth(1)} style={s.navBtn}>
                  <Text style={s.navArrow}>›</Text>
                </TouchableOpacity>
              </View>

              {/* Гарагийн толгой */}
              <View style={s.dowRow}>
                {DOW.map(d=>(
                  <View key={d} style={s.dowCell}>
                    <Text style={s.dowTxt}>{d}</Text>
                  </View>
                ))}
              </View>

              {/* Хуанли grid */}
              <ScrollView showsVerticalScrollIndicator={false} style={s.gridScroll}>
                <View style={s.grid}>
                  {cells.map((day,i)=>{
                    if(!day) return <View key={`e-${i}`} style={s.cell}/>
                    const isPer      = mPeriod.includes(day)
                    const isPred     = !isPer && mPred.includes(day)
                    const isTod      = isToday(day)
                    const hasN       = hasNote(day)
                    const dd         = mData[day]
                    const emojis     = dd ? daySummaryEmojis(dd).slice(0,2) : ''

                    // Ирээдүй эсэх
                    const cellDate  = new Date(viewYear, viewMonth-1, day)
                    const todayDate = new Date(todayYear, todayMonth-1, todayDay)
                    const isFuture  = cellDate > todayDate

                    const bg = isPer    ? theme.periodFill
                             : isPred   ? '#FCE4EC'
                             : isTod    ? theme.todayFill
                             : hasN     ? 'rgba(232,245,233,0.92)'
                             : isFuture ? 'rgba(200,200,200,0.15)'
                             : 'transparent'

                    const txtC = isPer    ? 'white'
                               : isPred   ? '#C2185B'
                               : isTod    ? 'white'
                               : hasN     ? '#2E7D32'
                               : isFuture ? '#BBBBBB'
                               : '#1A1A1A'

                    const borderC = isTod    ? theme.todayBorder
                                  : isPer    ? theme.periodBorder
                                  : isPred   ? '#F48FB1'
                                  : hasN     ? '#81C784'
                                  : 'transparent'

                    return (
                      <TouchableOpacity
                        key={day}
                        style={[s.cell, s.dayCell, {backgroundColor:bg, borderColor:borderC}]}
                        onPress={()=>{
                          if(isFuture) {
                            Alert.alert(
                              '🌸 Ирээдүйн өдөр',
                              'Энэ өдөр ирээгүй байна! Тэмдэглэл оруулахын тулд тэр өдрийг хүлээгээрэй 🐱',
                              [{text:'Ойлголоо', style:'cancel'}]
                            )
                            return
                          }
                          setDetail({y:viewYear,m:viewMonth,d:day})
                        }}
                        activeOpacity={isFuture ? 0.4 : 0.75}
                      >
                        <Text style={[s.dayNum,{color:txtC}]}>{day}</Text>
                        {isPred
                          ? <Text style={s.predDot}>·</Text>
                          : emojis
                          ? <Text style={s.emoji}>{emojis}</Text>
                          : null}
                      </TouchableOpacity>
                    )
                  })}
                </View>

                {/* Legend */}
                <View style={s.legend}>
                  {[
                    {c:theme.periodFill,         label:'Сарын тэмдэг ирсэн өдрүүд',  border:theme.periodBorder},
                    {c:'#FCE4EC',                label:'Сарын тэмдэг ирэх боломжтой өдрүүд',        border:'#F48FB1'},
                    {c:theme.todayFill,          label:'Өнөөдөр',        border:theme.todayBorder},
                    {c:'rgba(232,245,233,0.92)', label:'Тэмдэглэл оруулсан өдрүүд',  border:'#81C784'},
                  ].map((it,i)=>(
                    <View key={i} style={s.legendItem}>
                      <View style={[s.legendDot,{backgroundColor:it.c,
                        borderWidth:1.5,borderColor:it.border}]}/>
                      <Text style={s.legendTxt}>{it.label}</Text>
                    </View>
                  ))}
                </View>
                <View style={{height:40}}/>
              </ScrollView>
            </>
          )}

        </View>
      </View>
    </Modal>
  )
}

const s = StyleSheet.create({
  overlay:     { flex:1, backgroundColor:'rgba(0,0,0,0.4)', justifyContent:'flex-end' },
  sheet:       { backgroundColor:'white', borderTopLeftRadius:28, borderTopRightRadius:28,
    height:height*0.88, paddingHorizontal:20, overflow:'hidden' },

  header:      { flexDirection:'row', alignItems:'center', justifyContent:'space-between',
    paddingTop:20, paddingBottom:12 },
  backBtn:     { width:70 },
  backTxt:     { fontSize:15, color:'#EC407A', fontWeight:'700' },
  headerTitle: { fontSize:18, fontWeight:'900', color:'#1A1A1A' },

  nav:         { flexDirection:'row', alignItems:'center', justifyContent:'space-between',
    marginBottom:14, backgroundColor:'#FFF5F8', borderRadius:16,
    paddingVertical:8, paddingHorizontal:8 },
  navBtn:      { width:44, height:44, justifyContent:'center', alignItems:'center' },
  navArrow:    { fontSize:32, color:'#EC407A', fontWeight:'700', lineHeight:36 },
  monthTitle:  { fontSize:16, fontWeight:'900', color:'#1A1A1A' },

  dowRow:      { flexDirection:'row', marginBottom:6 },
  dowCell:     { width:CELL, alignItems:'center' },
  dowTxt:      { fontSize:12, fontWeight:'700', color:'#BBAAAA' },

  gridScroll:  { flex:1 },
  grid:        { flexDirection:'row', flexWrap:'wrap' },
  cell:        { width:CELL, height:CELL*1.18, alignItems:'center', justifyContent:'center' },
  dayCell:     { borderRadius:12, borderWidth:2 },
  dayNum:      { fontSize:15, fontWeight:'800' },
  emoji:       { fontSize:9, marginTop:1 },
  predDot:     { fontSize:14, color:'#F48FB1', marginTop:-2, lineHeight:14 },

  legend:      { flexDirection:'row', flexWrap:'wrap', gap:16,
    marginTop:20, marginHorizontal:4 },
  legendItem:  { flexDirection:'row', alignItems:'center', gap:6 },
  legendDot:   { width:14, height:14, borderRadius:7 },
  legendTxt:   { fontSize:12, color:'#888', fontWeight:'600' },
})
