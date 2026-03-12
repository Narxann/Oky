/**
 * components/ScrollPicker.tsx
 * iOS drum-roll маягийн scroll picker — bottom sheet дотор.
 * Жижиг, цэвэрхэн — AlertPrompt шиг том биш.
 */
import React, { useRef, useEffect, useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  Modal, FlatList, Dimensions, TextInput,
} from 'react-native'

const { height } = Dimensions.get('window')
const ITEM_H = 44

export interface ScrollPickerProps {
  vis:      boolean
  title:    string
  items:    string[]
  selected: string
  onClose:  () => void
  onSelect: (v: string) => void
  searchable?: boolean
}

export default function ScrollPicker({
  vis, title, items, selected, onClose, onSelect, searchable,
}: ScrollPickerProps) {
  const [search, setSearch] = useState('')
  const listRef = useRef<FlatList>(null)

  const filtered = search
    ? items.filter(i => i.toLowerCase().includes(search.toLowerCase()))
    : items

  useEffect(() => {
    if (!vis) { setSearch(''); return }
    // Сонгосон item рүү scroll хийнэ
    const idx = filtered.indexOf(selected)
    if (idx > 0) {
      setTimeout(() => {
        listRef.current?.scrollToIndex({ index: idx, animated: true, viewPosition: 0.5 })
      }, 300)
    }
  }, [vis])

  const handleSelect = (item: string) => {
    onSelect(item)
    onClose()
  }

  return (
    <Modal visible={vis} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.overlay}>
        <TouchableOpacity style={s.backdrop} onPress={onClose} activeOpacity={1}/>
        <View style={s.sheet}>
          {/* Header */}
          <View style={s.header}>
            <TouchableOpacity onPress={onClose} style={s.cancelBtn}>
              <Text style={s.cancelTxt}>Болих</Text>
            </TouchableOpacity>
            <Text style={s.title}>{title}</Text>
            <View style={{width:56}}/>
          </View>

          {/* Search */}
          {(searchable || items.length > 10) && (
            <View style={s.searchWrap}>
              <Text style={s.searchIcon}>🔍</Text>
              <TextInput
                style={s.searchInput}
                placeholder="Хайх..."
                placeholderTextColor="#AAA"
                value={search}
                onChangeText={setSearch}
                autoCapitalize="none"
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Text style={s.clearBtn}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* List */}
          <FlatList
            ref={listRef}
            data={filtered}
            keyExtractor={item => item}
            style={s.list}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            getItemLayout={(_, index) => ({
              length: ITEM_H, offset: ITEM_H * index, index,
            })}
            onScrollToIndexFailed={() => {}}
            renderItem={({ item }) => {
              const isSel = item === selected
              return (
                <TouchableOpacity
                  style={[s.item, isSel && s.itemSel]}
                  onPress={() => handleSelect(item)}
                  activeOpacity={0.7}
                >
                  <Text style={[s.itemTxt, isSel && s.itemTxtSel]}>{item}</Text>
                  {isSel && <Text style={s.checkmark}>✓</Text>}
                </TouchableOpacity>
              )
            }}
            ListEmptyComponent={
              <View style={s.empty}>
                <Text style={s.emptyTxt}>Олдсонгүй</Text>
              </View>
            }
          />
        </View>
      </View>
    </Modal>
  )
}

const s = StyleSheet.create({
  overlay:    { flex:1, justifyContent:'flex-end' },
  backdrop:   { ...StyleSheet.absoluteFillObject, backgroundColor:'rgba(0,0,0,0.35)' },
  sheet:      {
    backgroundColor:'white',
    borderTopLeftRadius:24, borderTopRightRadius:24,
    maxHeight: height * 0.55,
    paddingBottom: 24,
  },
  header:     {
    flexDirection:'row', alignItems:'center', justifyContent:'space-between',
    paddingHorizontal:16, paddingTop:16, paddingBottom:12,
    borderBottomWidth:1, borderBottomColor:'#F0F0F0',
  },
  cancelBtn:  { width:56 },
  cancelTxt:  { fontSize:15, color:'#888', fontWeight:'600' },
  title:      { fontSize:16, fontWeight:'900', color:'#1A1A1A', textAlign:'center' },
  searchWrap: {
    flexDirection:'row', alignItems:'center',
    margin:12, marginBottom:4,
    backgroundColor:'#F4F4F4', borderRadius:12,
    paddingHorizontal:12, paddingVertical:8, gap:8,
  },
  searchIcon:  { fontSize:14 },
  searchInput: { flex:1, fontSize:15, color:'#333', padding:0 },
  clearBtn:    { fontSize:14, color:'#AAA', fontWeight:'700' },
  list:        { },
  item:        {
    height: ITEM_H,
    flexDirection:'row', alignItems:'center',
    paddingHorizontal:20,
    borderBottomWidth:1, borderBottomColor:'#F7F7F7',
  },
  itemSel:    { backgroundColor:'#FFF0F5' },
  itemTxt:    { flex:1, fontSize:16, color:'#333', fontWeight:'500' },
  itemTxtSel: { color:'#EC407A', fontWeight:'800' },
  checkmark:  { fontSize:16, color:'#EC407A', fontWeight:'900' },
  empty:      { padding:24, alignItems:'center' },
  emptyTxt:   { color:'#AAA', fontSize:15 },
})
