// cSpell:ignore Nour Soltani
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, StatusBar, StyleSheet, Text, View } from "react-native";
import FloatingLogo from "../components/FloatingLogo";

const SplashScreen = () => {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      // Goes to login.js
      router.replace("/login");
    }, 3000);

    return () => clearTimeout(timer);
  }, [fadeAnim, router]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />
      <Animated.View style={{ opacity: fadeAnim, alignItems: "center" }}>
        <FloatingLogo size={180} />
        <Text style={styles.title}>LASER GUARD</Text>
        <View style={styles.separator} />
        <Text style={styles.subtitle}>AI-POWERED SECURITY</Text>
      </Animated.View>
      <View style={styles.footer}>
        <Text style={styles.classText}>CLASSE: 2DNI 1</Text>
        <Text style={styles.devText}>BY NOUR SOLTANI</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "bold",
    letterSpacing: 4,
    marginTop: 10,
  },
  separator: {
    height: 2,
    width: 50,
    backgroundColor: "#ff2e2e",
    marginVertical: 10,
  },
  subtitle: {
    color: "#ff2e2e",
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "600",
  },
  footer: { position: "absolute", bottom: 50, alignItems: "center" },
  classText: { color: "#444", fontSize: 12, fontWeight: "bold" },
  devText: { color: "#222", fontSize: 10, marginTop: 5 },
});

export default SplashScreen;
