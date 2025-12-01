import { FONT_FAMILIES } from "@/src/constants/fonts";
import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { useQuran } from "../src/context/QuranContext";
import { initDatabase } from "../src/services/database/db";

SplashScreen.preventAutoHideAsync();

export default function SplashScreenComponent() {
  const router = useRouter();
  const { initializeQuran } = useQuran();

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 3000));
      await initDatabase();
      await initializeQuran();
      await SplashScreen.hideAsync();
      router.replace("/(tabs)");
    } catch (err) {
      console.error("Error initializing app:", err);
      await SplashScreen.hideAsync();
      router.replace("/(tabs)");
    }
  };

  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 800 }),
        withTiming(0.3, { duration: 800 })
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={[styles.title, { fontFamily: FONT_FAMILIES.english.bold }]}>
          DeenGuide
        </Text>
        <Text style={[styles.subtitle, { fontFamily: FONT_FAMILIES.english.regular }]}>
          Your Islamic Companion
        </Text>
      </View>
      
      <View style={styles.dotsContainer}>
        <Animated.View style={[styles.dot, animatedStyle]} />
        <Animated.View style={[styles.dot, animatedStyle, { animationDelay: 200 }]} />
        <Animated.View style={[styles.dot, animatedStyle, { animationDelay: 400 }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingVertical: 80,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 36,
    color: "#10B981",
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
  },
  dotsContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 40,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#10B981",
  },
});
