import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "@/constants/theme";
import * as Accounts from "@/src/core/accounts";
import AccountRow from "@/src/ui/components/AccountRow";
import { Pressable } from "react-native";
import { useThemeColor } from "@/hooks/use-theme-color";
import { ActionSheet } from "@/components/ui/action-sheet";

export default function HomeScreen() {
  const [accounts, setAccounts] = useState<Accounts.Account[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [actionSheetVisible, setActionSheetVisible] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Accounts.Account | null>(null);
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

  const handleLongPress = (account: Accounts.Account) => {
    setSelectedAccount(account);
    setActionSheetVisible(true);
  };

  const handleDelete = async () => {
    if (!selectedAccount) return;
    try {
      await Accounts.deleteAccount(selectedAccount.id);
      setActionSheetVisible(false);
      loadData(); // Reload list
    } catch (e) {
      console.error(e);
    }
  };

  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const tintColor = useThemeColor({}, "tint");
  const secondaryColor = useThemeColor({}, "secondary");
  const textSecondaryColor = useThemeColor({}, "textSecondary");
  const textTertiaryColor = useThemeColor({}, "textTertiary");

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: textColor }]}>Authenticator</Text>
        <Pressable style={styles.settingsBtn}>
          <Ionicons
            name="settings-outline"
            size={24}
            color={textColor}
          />
        </Pressable>
      </View>

      <FlatList
        data={accounts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AccountRow 
            account={item} 
            onLongPress={() => handleLongPress(item)} 
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={textColor}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={64}
              color={textTertiaryColor}
            />
            <Text style={[styles.emptyText, { color: textColor }]}>No accounts yet</Text>
            <Text style={[styles.emptySubtext, { color: textSecondaryColor }]}>
              Add detailed security to your apps.
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <Pressable
        style={[styles.fab, { backgroundColor: secondaryColor, shadowColor: secondaryColor }]}
        onPress={() => {
          // Navigate to Scan or Add
          router.push("/modal"); // Temporary
        }}
      >
        <Ionicons name="add" size={32} color="#FFF" />
      </Pressable>

      <ActionSheet
        visible={actionSheetVisible}
        onClose={() => setActionSheetVisible(false)}
        title={`Manage ${selectedAccount?.label || "Account"}`}
        options={[
          {
            label: "Delete Account",
            isDestructive: true,
            icon: "trash-outline",
            onPress: handleDelete,
          },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  },
  emptySubtext: {
    fontSize: 16,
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
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
});
