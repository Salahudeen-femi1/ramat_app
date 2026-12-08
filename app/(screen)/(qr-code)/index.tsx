
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import {
  CameraView,
  useCameraPermissions,
} from "expo-camera";

export default function ScannerScreen() {
  const [permission, requestPermission] =
    useCameraPermissions();

  const [scanned, setScanned] = useState(false);
  const [scannedData, setScannedData] = useState("");

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;

    setScanned(true);
    setScannedData(data);

    console.log("QR Code Data:", data);
  };

  // Loading permission status
  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2D5A27" />
      </View>
    );
  }

  // Request camera permission
  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.title}>Camera Access Required</Text>

        <Text style={styles.description}>
          Ramat Pickup needs access to your camera
          to scan restaurant QR codes.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>
            Allow Camera Access
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
        onBarcodeScanned={
          scanned ? undefined : handleBarcodeScanned
        }
      />

      <View style={styles.overlay}>
        <Text style={styles.instruction}>
          Scan the restaurant QR code
        </Text>

        <Text style={styles.subInstruction}>
          Position the QR code inside the frame
        </Text>

        <View style={styles.scanFrame}>
          <View style={styles.scanLine} />
        </View>

        {scanned && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultTitle}>
              QR Code Detected!
            </Text>

            <Text style={styles.resultText}>
              {scannedData}
            </Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() => {
                setScanned(false);
                setScannedData("");
              }}
            >
              <Text style={styles.buttonText}>
                Scan Again
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#F9FAF2",
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#2D5A27",
    marginBottom: 12,
  },

  description: {
    fontSize: 15,
    color: "#757872",
    textAlign: "center",
    lineHeight: 23,
  },

  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
    backgroundColor: "rgba(0,0,0,0.25)",
  },

  instruction: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },

  subInstruction: {
    color: "#fff",
    fontSize: 14,
    marginBottom: 35,
  },

  scanFrame: {
    width: 260,
    height: 260,
    borderWidth: 3,
    borderColor: "#2D5A27",
    borderRadius: 20,
    overflow: "hidden",
    justifyContent: "center",
  },

  scanLine: {
    height: 2,
    backgroundColor: "#2D5A27",
  },

  resultContainer: {
    backgroundColor: "#FDFBF7",
    padding: 20,
    borderRadius: 15,
    width: "100%",
    marginTop: 30,
    alignItems: "center",
  },

  resultTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2D5A27",
    marginBottom: 10,
  },

  resultText: {
    color: "#333",
    textAlign: "center",
  },

  button: {
    backgroundColor: "#2D5A27",
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 10,
    marginTop: 20,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
