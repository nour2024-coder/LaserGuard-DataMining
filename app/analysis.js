import { useLocalSearchParams, useRouter } from "expo-router";
import { BarChart2, ChevronLeft, Target } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function AnalysisScreen() {
  const router = useRouter();
  const { ldr, intrusions, result } = useLocalSearchParams();

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <ChevronLeft color="#fff" size={28} />
      </TouchableOpacity>

      <Text style={styles.title}>AI CLUSTER REPORT</Text>

      <View style={styles.card}>
        <View style={styles.row}>
          <BarChart2 color="#3b82f6" size={24} />
          <Text style={styles.label}>SENSOR COORDINATES</Text>
        </View>
        <Text style={styles.dataPoint}>
          LDR Value: <Text style={styles.white}>{ldr}</Text>
        </Text>
        <Text style={styles.dataPoint}>
          Intrusions: <Text style={styles.white}>{intrusions}</Text>
        </Text>
      </View>

      <View style={[styles.card, styles.resultCard]}>
        <View style={styles.row}>
          <Target color="#00ff00" size={24} />
          <Text style={styles.label}>K-MEANS CLASSIFICATION</Text>
        </View>
        <Text style={styles.resultValue}>{result || "Processing..."}</Text>
      </View>

      <Text style={styles.explanation}>
        The system uses Euclidean distance to compare real-time data against
        pre-defined clusters (Human vs. Pet).
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", padding: 25, paddingTop: 60 },
  backBtn: { marginBottom: 20 },
  title: { color: "#fff", fontSize: 26, fontWeight: "bold", marginBottom: 30 },
  card: {
    backgroundColor: "#0d0d0d",
    padding: 25,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1a1a1a",
    marginBottom: 20,
  },
  resultCard: { borderColor: "#00ff0033", backgroundColor: "#00ff0005" },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  label: {
    color: "#666",
    fontSize: 12,
    fontWeight: "bold",
    marginLeft: 10,
    letterSpacing: 1,
  },
  dataPoint: { color: "#444", fontSize: 18, marginBottom: 5 },
  white: { color: "#fff", fontWeight: "bold" },
  resultValue: {
    color: "#00ff00",
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
  },
  explanation: {
    color: "#333",
    fontSize: 12,
    textAlign: "center",
    marginTop: 20,
    lineHeight: 18,
  },
});
