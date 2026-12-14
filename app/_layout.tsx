import { Stack, useRouter, useSegments } from "expo-router";
import { Auth, onAuthStateChanged } from "firebase/auth";
import { useEffect } from "react";
// @ts-ignore
import { auth } from "../firebaseConfig";

export default function RootLayout() {
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth as Auth, (user) => {
      const currentRoute = segments[0];

      // If user is logged in and on Splash or Login, send to Dashboard
      if (
        user &&
        (currentRoute === "login" ||
          currentRoute === undefined ||
          currentRoute === "")
      ) {
        router.replace("/dashboard");
      }
      // If user is NOT logged in and trying to see Dashboard, send to Login
      else if (
        !user &&
        (currentRoute === "dashboard" || currentRoute === "analysis")
      ) {
        router.replace("/login");
      }
    });

    return unsubscribe;
  }, [segments, router]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="dashboard" />
    </Stack>
  );
}
