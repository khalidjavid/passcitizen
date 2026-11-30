import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { API } from "./tutor";
import { colors, space } from "./theme";

// The website hosts the legal pages; the app links to them (both stores require an in-app privacy link).
export const PRIVACY_URL = `${API}/privacy`;
export const TERMS_URL = `${API}/terms`;

export function LegalLinks() {
  return (
    <View style={styles.row}>
      <Pressable onPress={() => Linking.openURL(PRIVACY_URL)} accessibilityRole="link">
        <Text style={styles.link}>Privacy policy</Text>
      </Pressable>
      <Pressable onPress={() => Linking.openURL(TERMS_URL)} accessibilityRole="link">
        <Text style={styles.link}>Terms of use</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: space.xl, justifyContent: "center" },
  link: { color: colors.muted, fontSize: 14, textDecorationLine: "underline" },
});
