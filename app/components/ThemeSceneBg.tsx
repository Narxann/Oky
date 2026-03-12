import React from "react";
import { Dimensions, Image, StyleSheet, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";

const { width, height } = Dimensions.get("window");
function HillsBg() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image
        source={require("../../assets/images/hills.png")}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
      />
    </View>
  );
}

function VillageBg() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image
        source={require("../../assets/images/village.png")}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
      />
    </View>
  );
}

function MosaicBg() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image
        source={require("../../assets/images/mosaic.png")}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
      />
    </View>
  );
}
function DesertBg() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image
        source={require("../../assets/images/desert.png")}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
      />
    </View>
  );
}
const c = StyleSheet.create({
  cloud: {
    position: "absolute",
    backgroundColor: "rgba(255,255,255,0.88)",
    borderRadius: 999,
  },
});
export default function ThemeSceneBg() {
  const { theme } = useTheme();
  if (theme.id === "hills") return <HillsBg />;
  if (theme.id === "village") return <VillageBg />;
  if (theme.id === "mosaic") return <MosaicBg />;
  return <DesertBg />;
}
