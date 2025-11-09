import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  SectionList,
  StyleSheet,
  Animated,
  Image,
  RefreshControl,
  Dimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

const BASE_URL = "http://localhost:3000";
const { width } = Dimensions.get("window");

const COLORS = {
  PRIMARY: "#4CAF50",
  SECONDARY: "#FF5722",
  BACKGROUND: "#F5F5F5",
  CARD: "#FFFFFF",
  TEXT_PRIMARY: "#1E1E1E",
  TEXT_SECONDARY: "#6D6D6D",
  BORDER: "#E0E0E0",
  STOCK_GREEN_BG: "#E8F5E9",
  STOCK_GREEN_TEXT: "#2E7D32",
  STOCK_RED_BG: "#FFEBEE",
  STOCK_RED_TEXT: "#C62828",
};

const StockBadge = ({ inStock }) => (
  <View
    style={[
      styles.stockBadge,
      { backgroundColor: inStock ? COLORS.STOCK_GREEN_BG : COLORS.STOCK_RED_BG },
    ]}
  >
    <Text
      style={[
        styles.stockText,
        { color: inStock ? COLORS.STOCK_GREEN_TEXT : COLORS.STOCK_RED_TEXT },
      ]}
    >
      {inStock ? "In Stock" : "Out of Stock"}
    </Text>
  </View>
);

export default function App() {
  const [tab, setTab] = useState("menu");
  const [menu, setMenu] = useState([]);
  const [sections, setSections] = useState([]);
  const [randomItem, setRandomItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const listFadeAnim = useRef(new Animated.Value(0)).current;
  const randomFadeAnim = useRef(new Animated.Value(0)).current;
  const randomScaleAnim = useRef(new Animated.Value(0.9)).current;

  async function fetchMenu() {
    setLoading(true);
    setError("");
    setMenu([]);
    setSections([]);
    try {
      const res = await fetch(`${BASE_URL}/menu`);
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || `Failed to load menu (Status: ${res.status})`);
      }
      const json = await res.json();
      setMenu(json.items || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchRandom() {
    setLoading(true);
    setError("");
    setRandomItem(null);
    try {
      const res = await fetch(`${BASE_URL}/menu/random`);
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || `Failed to load random item (Status: ${res.status})`);
      }
      const json = await res.json();
      setRandomItem(json);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (tab === "menu") {
      fetchMenu();
    } else {
      fetchRandom();
    }
  }, [tab]);

  useEffect(() => {
    if (menu.length > 0) {
      const grouped = menu.reduce((acc, item) => {
        if (!acc[item.category]) acc[item.category] = [];
        acc[item.category].push(item);
        return acc;
      }, {});
      const secs = Object.keys(grouped)
        .sort()
        .map((key) => ({ title: key, data: grouped[key] }));
      setSections(secs);

      listFadeAnim.setValue(0);
      Animated.timing(listFadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [menu]);

  useEffect(() => {
    if (randomItem) {
      randomFadeAnim.setValue(0);
      randomScaleAnim.setValue(0.9);
      Animated.parallel([
        Animated.timing(randomFadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(randomScaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [randomItem]);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.image} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Ionicons name="cafe-outline" size={48} color={COLORS.PRIMARY} />
        </View>
      )}
      <View style={styles.cardBody}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.category}>{item.category}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.price}>Rs. {item.price.toFixed(2)}</Text>
          <StockBadge inStock={item.inStock} />
        </View>
      </View>
    </View>
  );

  const renderSectionHeader = ({ section: { title } }) => (
    <View style={styles.sectionHeaderContainer}>
      <Text style={styles.sectionHeader}>{title}</Text>
    </View>
  );

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.centeredContainer}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          <Text style={styles.loadingText}>Loading menu...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centeredContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={COLORS.STOCK_RED_TEXT} />
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={tab === "menu" ? fetchMenu : fetchRandom}
          >
            <Ionicons name="refresh" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (tab === "menu") {
      return (
        <Animated.View style={{ opacity: listFadeAnim, flex: 1 }}>
          <SectionList
            sections={sections}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            renderSectionHeader={renderSectionHeader}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={fetchMenu} />
            }
            ListEmptyComponent={() => (
              !loading && (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No items available right now.</Text>
                </View>
              )
            )}
          />
        </Animated.View>
      );
    }

    if (tab === "random" && randomItem) {
      return (
        <View style={styles.centeredContainer}>
          <Animated.View
            style={[
              styles.randomCard,
              {
                opacity: randomFadeAnim,
                transform: [{ scale: randomScaleAnim }],
              },
            ]}
          >
            {randomItem.image ? (
              <Image source={{ uri: randomItem.image }} style={styles.randomImage} />
            ) : (
              <View style={styles.imagePlaceholderLarge}>
                <Ionicons name="cafe-outline" size={72} color={COLORS.PRIMARY} />
              </View>
            )}
            <View style={styles.randomCardBody}>
              <Text style={styles.randomName}>{randomItem.name}</Text>
              <Text style={styles.randomCategory}>{randomItem.category}</Text>
              <Text style={styles.randomPrice}>
                Rs. {Number(randomItem.price).toFixed(2)}
              </Text>
              <StockBadge inStock={randomItem.inStock} />
            </View>
          </Animated.View>
          <TouchableOpacity
            style={styles.anotherButton}
            onPress={fetchRandom}
          >
            <Ionicons name="shuffle-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.anotherText}>Surprise Me Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return null;
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Café Delight</Text>
          <Text style={styles.subtitle}>A fresh start to your day</Text>
        </View>

        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tabButton, tab === "menu" && styles.activeTab]}
            onPress={() => setTab("menu")}
          >
            <Ionicons
              name="list-outline"
              size={24}
              color={tab === "menu" ? COLORS.PRIMARY : COLORS.TEXT_SECONDARY}
            />
            <Text
              style={[styles.tabLabel, tab === "menu" && styles.activeLabel]}
            >
              Browse
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, tab === "random" && styles.activeTab]}
            onPress={() => setTab("random")}
          >
            <Ionicons
              name="gift-outline"
              size={24}
              color={tab === "random" ? COLORS.PRIMARY : COLORS.TEXT_SECONDARY}
            />
            <Text
              style={[styles.tabLabel, tab === "random" && styles.activeLabel]}
            >
              Surprise
            </Text>
          </TouchableOpacity>
        </View>

        {renderContent()}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  headerContainer: {
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.TEXT_PRIMARY,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginTop: 4,
  },
  tabsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginHorizontal: 16,
    marginBottom: 16,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    marginHorizontal: 6,
  },
  activeTab: {
    borderColor: COLORS.PRIMARY,
    backgroundColor: "#E8F5E9",
  },
  tabLabel: {
    fontWeight: "600",
    color: COLORS.TEXT_SECONDARY,
    fontSize: 15,
  },
  activeLabel: {
    color: COLORS.PRIMARY,
  },
  sectionHeaderContainer: {
    backgroundColor: COLORS.BACKGROUND,
    paddingTop: 12,
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.TEXT_PRIMARY,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.PRIMARY,
  },
  card: {
    backgroundColor: COLORS.CARD,
    borderRadius: 18,
    marginBottom: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  image: {
    width: "100%",
    height: 180,
  },
  imagePlaceholder: {
    width: "100%",
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EAEAEA",
  },
  cardBody: {
    padding: 16,
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.TEXT_PRIMARY,
  },
  category: {
    fontSize: 13,
    color: COLORS.TEXT_SECONDARY,
    marginTop: 2,
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.PRIMARY,
  },
  stockBadge: {
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  stockText: {
    fontWeight: "500",
    fontSize: 12,
  },
  randomCard: {
    backgroundColor: COLORS.CARD,
    borderRadius: 28,
    overflow: "hidden",
    width: width * 0.9,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  randomImage: {
    width: "100%",
    height: 280,
  },
  imagePlaceholderLarge: {
    width: "100%",
    height: 280,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EAEAEA",
  },
  randomCardBody: {
    padding: 20,
    alignItems: "center",
  },
  randomName: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.TEXT_PRIMARY,
    textAlign: "center",
    marginBottom: 8,
  },
  randomCategory: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 12,
  },
  randomPrice: {
    fontSize: 20,
    color: COLORS.PRIMARY,
    fontWeight: "800",
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: COLORS.PRIMARY,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 30,
    marginTop: 24,
    flexDirection: "row",
    alignItems: "center",
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  anotherButton: {
    backgroundColor: COLORS.SECONDARY,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 30,
    marginTop: 32,
    flexDirection: "row",
    alignItems: "center",
  },
  anotherText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  error: {
    color: COLORS.STOCK_RED_TEXT,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "500",
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    color: COLORS.TEXT_SECONDARY,
    fontSize: 16,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 100,
  },
  emptyText: {
    textAlign: "center",
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
  },
});
