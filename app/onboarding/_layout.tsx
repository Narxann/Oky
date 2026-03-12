import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TabLayout() {
  return (
    <Tabs>

      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({color,size}) => (
            <Ionicons name="home" color={color} size={size}/>
          )
        }}
      />

      <Tabs.Screen
        name="calendar"
        options={{
          title: "Calendar",
          tabBarIcon: ({color,size}) => (
            <Ionicons name="calendar" color={color} size={size}/>
          )
        }}
      />

      <Tabs.Screen
        name="gps"
        options={{
          title: "GPS",
          tabBarIcon: ({color,size}) => (
            <Ionicons name="location" color={color} size={size}/>
          )
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({color,size}) => (
            <Ionicons name="person" color={color} size={size}/>
          )
        }}
      />

    </Tabs>
  );
}