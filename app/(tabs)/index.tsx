import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "@/constants/theme";
import * as Accounts from "@/src/core/accounts";
import AccountRow from "@/src/ui/components/AccountRow";
import { Pressable } from "react-native";

export default function HomeScreen() {
  const [accounts, setAccounts] = useState<Accounts.Account[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const loadData = async () => {
    try {
      const data = await Accounts.getAllAccounts();
      setAccounts(data);
    } catch (e) {
      console.error(e);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, []),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Authenticator</Text>
        <Pressable style={styles.settingsBtn}>
          <Ionicons
            name="settings-outline"
            size={24}
            color={Colors.dark.text}
          />
        </Pressable>
      </View>

      <FlatList
        data={accounts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <AccountRow account={item} />}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.dark.text}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={64}
              color={Colors.dark.textTertiary}
            />
            <Text style={styles.emptyText}>No accounts yet</Text>
            <Text style={styles.emptySubtext}>
              Add detailed security to your apps.
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <Pressable
        style={styles.fab}
        onPress={() => {
          // Navigate to Scan or Add
          router.push("/modal"); // Temporary
        }}
      >
        <Ionicons name="add" size={32} color="#FFF" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  settingsBtn: {
    padding: 8,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100, // Space for FAB
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 48,
    marginTop: 64,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  emptySubtext: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    marginTop: 8,
  },
  fab: {
    position: "absolute",
    bottom: 32,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.dark.secondary, // Blue
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.dark.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
});
