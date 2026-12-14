// cspell:ignore Nour Soltani unsub laserguard Classe Projet
import { useRouter } from "expo-router";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { onValue, ref, update } from "firebase/database";
import {
  Activity,
  BrainCircuit,
  LogOut,
  PhoneCall,
  ShieldAlert,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, database } from "../firebaseConfig";

const Dashboard = () => {
  const router = useRouter();
  const [intrusions, setIntrusions] = useState(0);
  const [isSecure, setIsSecure] = useState(true);
  const [ldrValue, setLdrValue] = useState(0);
  const [lastSeen, setLastSeen] = useState("Connecting...");
  const [aiStatus, setAiStatus] = useState("Ready");

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) router.replace("/login");
    });
    return () => unsubAuth()
  }, [router]);

  useEffect(() => {
    const systemRef = ref(database, "/system");
    const unsubscribe = onValue(systemRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        setLdrValue(data.ldrValue ?? 0);
        setIntrusions(data.intrusions ?? 0);
        const statusString = String(data.status || "")
          .trim()
          .toUpperCase();
        setIsSecure(statusString !== "ALARM");
        if (data.aiAnalysis) setAiStatus(data.aiAnalysis);
        setLastSeen(new Date().toLocaleTimeString());
      }
    });
    return () => unsubscribe();
  }, []);

  const handleAIRequest = async () => {
    if (aiStatus === "Analyzing..." || aiStatus === "Processing...") return;
    setAiStatus("Analyzing...");
    try {
      await update(ref(database, "/system"), {
        ai_trigger: true,
        aiAnalysis: "Processing...",
      });
    } catch (err) {
      Alert.alert("Error", "Check connection.");
      setAiStatus("Ready");
    }
  };

  // --- UPDATED LOGOUT LOGIC ---
  const handleLogout = async () => {
    try {
      // 1. Reset database values first
      await update(ref(database, "/system"), {
        intrusions: 0,
        status: "SECURE",
        aiAnalysis: "Ready",
      });
      // 2. Then sign out
      await signOut(auth);
      router.replace("/login");
    } catch (e) {
      Alert.alert("Logout Error", e.message);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>LASER GUARD</Text>
          <Text style={styles.headerSub}>
            {auth.currentUser?.email || "Student: Nour Soltani"}
          </Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <LogOut color="#ff4444" size={22} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody}>
        <View
          style={[
            styles.statusCard,
            {
              borderColor: isSecure ? "#00ff00" : "#ff0000",
              backgroundColor: isSecure ? "#0a1a0a" : "#1a0a0a",
              elevation: 10,
            },
          ]}
        >
          <ShieldAlert color={isSecure ? "#00ff00" : "#ff0000"} size={70} />
          <Text style={styles.statusText}>
            {isSecure ? "SYSTEM SECURE" : "BREACH DETECTED"}
          </Text>
          <Text
            style={[
              styles.thresholdText,
              { color: isSecure ? "#00ff00" : "#ff0000" },
            ]}
          >
            LDR Level: {ldrValue}
          </Text>
          <Text style={styles.syncText}>Last Sync: {lastSeen}</Text>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoBox}>
            <Activity color="#ff4444" size={20} />
            <Text style={styles.infoLabel}>Intrusions</Text>
            <Text style={styles.infoValue}>{intrusions}</Text>
          </View>
          <TouchableOpacity
            style={[
              styles.infoBox,
              (aiStatus === "Analyzing..." || aiStatus === "Processing...") && {
                borderColor: "#3b82f6",
              },
            ]}
            onPress={handleAIRequest}
          >
            <BrainCircuit color="#3b82f6" size={20} />
            <Text style={styles.infoLabel}>AI Engine</Text>
            <Text
              style={[styles.infoValue, { color: "#3b82f6", fontSize: 14 }]}
            >
              {aiStatus}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.emergencyBtn}
          onPress={() => Linking.openURL(`tel:197`)}
        >
          <PhoneCall color="#fff" size={24} />
          <Text style={styles.emergencyText}>CALL POLICE (197)</Text>
        </TouchableOpacity>

        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>Classe: 2DNI 1</Text>
          <Text style={styles.footerText}>Projet LaserGuard 2026</Text>
        </View>
      </ScrollView>
    </View>
  );
};

// ... keep your styles the same as before
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 25,
    paddingBottom: 20,
    backgroundColor: "#050505",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  headerSub: { color: "#444", fontSize: 11, marginTop: 4 },
  logoutBtn: { backgroundColor: "#1a1a1a", padding: 12, borderRadius: 12 },
  scrollBody: { padding: 25 },
  statusCard: {
    padding: 40,
    borderRadius: 30,
    alignItems: "center",
    borderWidth: 2,
    marginBottom: 20,
  },
  statusText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 15,
  },
  thresholdText: { fontSize: 16, marginTop: 10, fontWeight: "700" },
  syncText: { color: "#333", fontSize: 10, marginTop: 15 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  infoBox: {
    backgroundColor: "#0d0d0d",
    width: "48%",
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#1a1a1a",
  },
  infoLabel: { color: "#555", fontSize: 12, marginBottom: 5 },
  infoValue: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  emergencyBtn: {
    backgroundColor: "#ff0000",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
    borderRadius: 22,
  },
  emergencyText: {
    color: "#fff",
    fontWeight: "bold",
    marginLeft: 12,
    fontSize: 16,
  },
  footerContainer: { marginTop: 30, alignItems: "center" },
  footerText: { color: "#222", fontSize: 10, marginBottom: 2 },
});

export default Dashboard;
