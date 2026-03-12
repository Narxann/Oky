import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { getDb } from '../../lib/db';

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <View style={[styles.icon, focused && styles.iconActive]}>
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconActive: {
    backgroundColor: '#66BB6A',
  },
});

export default function HomeLayout() {
  const { userId, loadPrefs } = useTheme();

  // App restart хийгдэхэд theme/mascot DB-с load хийнэ
  useEffect(()=>{
    const init = async () => {
      if(userId) {
        await loadPrefs(userId);
        return;
      }
      try {
        const db = await getDb();
        const u = await db.getFirstAsync<{id:string}>('SELECT id FROM user ORDER BY created_at DESC LIMIT 1');
        if(u?.id) await loadPrefs(u.id);
      } catch{}
    };
    init();
  },[]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: 'white',
          borderTopWidth: 0,
          elevation: 10,
          height: 70,
          paddingBottom: 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="📅" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="👤" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="📝" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="⚙️" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
