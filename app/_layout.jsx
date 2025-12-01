import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { AudioProvider } from "../src/context/AudioContext";
import { QuranProvider } from "../src/context/QuranContext";
import { SettingsProvider } from "../src/context/SettingsContext";
import { ThemeProvider } from "../src/context/ThemeContext";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    "Inter-Regular": Inter_400Regular,
    "Inter-Medium": Inter_500Medium,
    "Inter-SemiBold": Inter_600SemiBold,
    "Inter-Bold": Inter_700Bold,
    "Uthmanic-Hafs": require("../assets/fonts/UthmanTN_v2-0.ttf"),
    "Uthmanic-Hafs-Bold": require("../assets/fonts/UthmanTNB_v2-0.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <ThemeProvider>
      <SettingsProvider>
        <QuranProvider>
          <AudioProvider>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="splash" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="surah/[id]" options={{ headerShown: false }} />
              <Stack.Screen name="search" options={{ headerShown: false }} />
            </Stack>
          </AudioProvider>
        </QuranProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}
