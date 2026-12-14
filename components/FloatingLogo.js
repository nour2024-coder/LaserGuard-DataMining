import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

// FIX: We are changing the name from logo.png to icon.png to match your folder
import LogoAsset from "../assets/images/icon.png";

export default function FloatingLogo({ size = 150 }) {
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -20,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [floatAnim]);

  return (
    <View style={styles.container}>
      <Animated.Image
        source={LogoAsset}
        style={[
          styles.logo,
          {
            width: size,
            height: size,
            transform: [{ translateY: floatAnim }],
          },
        ]}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  logo: {
    shadowColor: "#ff0000",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
  },
});
