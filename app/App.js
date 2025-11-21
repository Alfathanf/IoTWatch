import { useEffect, useRef, useState } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { enableScreens } from "react-native-screens";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MonitoringScreen } from "./src/screens/MonitoringScreen.js";
import { ControlScreen } from "./src/screens/ControlScreen.js";
import { LoginScreen } from "./src/screens/LoginScreen.js";
import { ProfileScreen } from "./src/screens/ProfileScreen.js";
import { assertConfig } from "./src/services/config.js";
import { AuthProvider, useAuth } from "./src/services/auth.js";
import { Text, TouchableOpacity, View, Animated, StyleSheet } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView, PanGestureHandler, State } from "react-native-gesture-handler";

const Tab = createBottomTabNavigator();
enableScreens(true);

// 🎨 Custom Splash Screen Component
function CustomSplashScreen({ onFinish }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Animasi masuk
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Animasi pulse berulang
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Delay sebelum fade out
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onFinish();
      });
    }, 2000); // Tampil selama 2 detik

    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
      <Animated.View
        style={{
          transform: [{ scale: Animated.multiply(scaleAnim, pulseAnim) }],
          alignItems: "center",
        }}
      >
        {/* Icon utama */}
        <View style={styles.iconCircle}>
          <Ionicons name="logo-rss" size={64} color="#ff7a59" />
        </View>

        {/* Nama aplikasi */}
        <Text style={styles.appTitle}>IOTWatch</Text>
        <Text style={styles.appSubtitle}>Temperature Monitoring System</Text>

        {/* Loading indicator */}
        <View style={styles.loadingContainer}>
          <View style={styles.loadingDot} />
          <View style={[styles.loadingDot, { animationDelay: "0.2s" }]} />
          <View style={[styles.loadingDot, { animationDelay: "0.4s" }]} />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

function Tabs({ navRef }) {
  const { token, logout } = useAuth();
  const [swipeLock, setSwipeLock] = useState(false);

  const tabList = token ? ["Monitoring", "Control", "Profile"] : ["Monitoring", "Control"];

  function goToAdjacentTab(direction) {
    try {
      const current = navRef.current?.getCurrentRoute()?.name;
      const idx = tabList.indexOf(current);
      if (idx === -1) return;
      const nextIdx = idx + direction;
      if (nextIdx < 0 || nextIdx >= tabList.length) return;
      navRef.current?.navigate(tabList[nextIdx]);
    } catch (e) {
      // ignore
    }
  }

  const onPanHandlerStateChange = (evt) => {
    const { nativeEvent } = evt;
    if (nativeEvent.state === State.END && !swipeLock) {
      const dx = nativeEvent.translationX ?? 0;
      const vx = nativeEvent.velocityX ?? 0;
      if (dx < -60 || vx < -500) {
        goToAdjacentTab(1);
      } else if (dx > 60 || vx > 500) {
        goToAdjacentTab(-1);
      }
    }
  };

  return (
    <PanGestureHandler onHandlerStateChange={onPanHandlerStateChange} activeOffsetY={[-10, 10]}>
      <View style={{ flex: 1 }}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: true,
            headerTitle: "IOTWatch",
            headerTitleAlign: "center",
            headerTintColor: "#1f2937",
            headerStyle: { backgroundColor: "#f8f9fb" },
            headerTitleStyle: { fontWeight: "600", fontSize: 18 },
            tabBarActiveTintColor: "#2563eb",
            tabBarInactiveTintColor: "#94a3b8",
            tabBarIcon: ({ color, size }) => {
              let iconName;
              if (route.name === "Monitoring") iconName = "analytics";
              else if (route.name === "Control") iconName = "options";
              else if (route.name === "Profile") iconName = "person";
              else iconName = "ellipse";
              return <Ionicons name={iconName} size={size} color={color} />;
            },
            headerRight: () =>
              token ? (
                <TouchableOpacity onPress={logout} style={{ paddingRight: 12 }}>
                  <Text style={{ color: "#2563eb", fontWeight: "600" }}>Logout</Text>
                </TouchableOpacity>
              ) : null,
          })}
        >
          <Tab.Screen name="Monitoring" component={MonitoringScreen} />
          {token ? (
            <>
              <Tab.Screen name="Control" component={ControlScreen} />
              <Tab.Screen name="Profile" component={ProfileScreen} />
            </>
          ) : (
            <Tab.Screen name="Control" component={LoginScreen} />
          )}
        </Tab.Navigator>
      </View>
    </PanGestureHandler>
  );
}

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const navRef = useRef();

  useEffect(() => {
    assertConfig();
  }, []);

  useEffect(() => {
    async function prepare() {
      try {
        await SplashScreen.preventAutoHideAsync();
        // Simulasi loading assets/fonts
        await new Promise((r) => setTimeout(r, 500));
      } catch (e) {
        // ignore
      } finally {
        setAppIsReady(true);
        try {
          await SplashScreen.hideAsync();
        } catch (e) {
          // ignore
        }
      }
    }

    prepare();
  }, []);

  const theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: "#f8f9fb",
    },
  };

  // Tampilkan custom splash screen
  if (!appIsReady || showSplash) {
    return appIsReady ? (
      <CustomSplashScreen onFinish={() => setShowSplash(false)} />
    ) : null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <NavigationContainer theme={theme} ref={navRef}>
            <Tabs navRef={navRef} />
          </NavigationContainer>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#ffdfd7ff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#ffc7b9ff",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: "700",
    color: "#1f2937",
    marginTop: 8,
    letterSpacing: 0.5,
  },
  appSubtitle: {
    fontSize: 16,
    fontWeight: "400",
    color: "#64748b",
    marginTop: 8,
    letterSpacing: 1,
  },
  loadingContainer: {
    flexDirection: "row",
    marginTop: 40,
    gap: 8,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#2563eb",
    opacity: 0.6,
  },
});