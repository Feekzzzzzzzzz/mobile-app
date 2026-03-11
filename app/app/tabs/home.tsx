import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/* ===========================
   TYPES
=========================== */
type Movie = {
  id: number;
  title: string;
  image?: string;
  status: "showing" | "coming_soon";
};

/* ===========================
   CONSTANTS
=========================== */
const { width } = Dimensions.get("window");
const SLIDE_INTERVAL = 3000;
const API_URL = "http://192.168.100.15:3000/api/movies";

/* ===========================
   ANIMATED COMPONENT
=========================== */
const AnimatedScrollView =
  Animated.createAnimatedComponent(ScrollView);

/* ===========================
   MAIN COMPONENT
=========================== */
export default function Index() {
  const insets = useSafeAreaInsets();

  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);
  const searchInputRef = useRef<TextInput>(null);

  /* ===========================
     FETCH MOVIES
  =========================== */
  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setMovies(data);
    } catch (error) {
      console.log("API Error:", error);
    } finally {
      setLoading(false);
    }
  };

  /* ===========================
     FILTER MOVIES BASED ON SEARCH
  =========================== */
  const filterMoviesBySearch = (moviesToFilter: Movie[]) => {
    if (!searchQuery.trim()) return moviesToFilter;
    
    return moviesToFilter.filter((movie) =>
      movie.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  /* ===========================
     MOVIE FILTERS
  =========================== */
  const comingSoonMovies = filterMoviesBySearch(
    movies.filter((movie) => movie.status === "coming_soon")
  );

  const nowShowingMovies = filterMoviesBySearch(
    movies.filter((movie) => movie.status === "showing")
  );

  // Check if we have any search results
  const hasSearchResults = comingSoonMovies.length > 0 || nowShowingMovies.length > 0;

  /* ===========================
     AUTO SLIDER
  =========================== */
  useEffect(() => {
    if (!scrollRef.current || comingSoonMovies.length === 0 || searchQuery) return;

    const interval = setInterval(() => {
      const nextIndex =
        currentIndex === comingSoonMovies.length - 1
          ? 0
          : currentIndex + 1;

      scrollRef.current?.scrollTo({
        x: nextIndex * width,
        animated: true,
      });

      setCurrentIndex(nextIndex);
    }, SLIDE_INTERVAL);

    return () => clearInterval(interval);
  }, [currentIndex, comingSoonMovies.length, searchQuery]);

  /* ===========================
     HANDLE SEARCH
  =========================== */
  const handleSearch = (text: string) => {
    setSearchQuery(text);
    setIsSearching(text.length > 0);
    // Reset slider index when searching
    setCurrentIndex(0);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ x: 0, animated: false });
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setIsSearching(false);
    searchInputRef.current?.blur();
  };

  /* ===========================
     HANDLE NAVIGATION
  =========================== */
  const navigateToRateFeeds = () => {
    router.push("/app/tabs/rate-feeds");
  };

  /* ===========================
     UI
  =========================== */
  return (
    <LinearGradient colors={["#8B0000", "#4B0000"]} style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Ionicons name="person-circle-outline" size={36} color="#FFD966" />
        <View style={styles.headerRight}>
          <Ionicons name="receipt-outline" size={22} color="#FFD966" />
          <Ionicons name="notifications-outline" size={22} color="#FFD966" />
        </View>
      </View>

      {/* SEARCH BAR */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color="#aaa" />
        <TextInput
          ref={searchInputRef}
          placeholder="Search for movies..."
          placeholderTextColor="#aaa"
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={handleSearch}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={clearSearch}>
            <Ionicons name="close-circle" size={18} color="#aaa" />
          </TouchableOpacity>
        )}
      </View>

      {/* SEARCH RESULTS COUNT */}
      {isSearching && (
        <View style={styles.searchResultsInfo}>
          <Text style={styles.searchResultsText}>
            Found {comingSoonMovies.length + nowShowingMovies.length} results
            {searchQuery ? ` for "${searchQuery}"` : ""}
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#FFD966" style={styles.loader} />
        ) : !hasSearchResults && isSearching ? (
          /* NO RESULTS VIEW */
          <View style={styles.noResultsContainer}>
            <Ionicons name="search-outline" size={60} color="#FFD966" style={{ opacity: 0.5 }} />
            <Text style={styles.noResultsText}>No movies found</Text>
            <Text style={styles.noResultsSubtext}>
              Try searching with a different keyword
            </Text>
            <TouchableOpacity style={styles.clearSearchButton} onPress={clearSearch}>
              <Text style={styles.clearSearchButtonText}>Clear Search</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* COMING SOON - Only show if there are results */}
            {comingSoonMovies.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>
                  COMING SOON {isSearching && `(${comingSoonMovies.length})`}
                </Text>

                <View style={styles.sliderContainer}>
                  <AnimatedScrollView
                    ref={scrollRef}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onScroll={Animated.event(
                      [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                      { useNativeDriver: false }
                    )}
                    scrollEventThrottle={16}
                  >
                    {comingSoonMovies.map((movie) => (
                      <TouchableOpacity
                        key={movie.id}
                        style={styles.slide}
                        activeOpacity={0.9}
                        onPress={() =>
                          router.push({
                            pathname: "../movie-details",
                            params: { id: movie.id },
                          })
                        }
                      >
                        <Image
                          source={{
                            uri:
                              movie.image ??
                              "https://via.placeholder.com/400x250",
                          }}
                          style={styles.slideImage}
                        />
                        <Text style={styles.comingSoonLabel}>
                          COMING SOON...
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </AnimatedScrollView>
                </View>
              </>
            )}

            {/* NOW SHOWING - Only show if there are results */}
            {nowShowingMovies.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>
                  NOW SHOWING {isSearching && `(${nowShowingMovies.length})`}
                </Text>

                <View style={styles.movieGrid}>
                  {nowShowingMovies.map((movie) => (
                    <TouchableOpacity
                      key={movie.id}
                      style={styles.movieCard}
                      onPress={() =>
                        router.push({
                          pathname: "../movie-details",
                          params: { id: movie.id },
                        })
                      }
                    >
                      <Image
                        source={{
                          uri: movie.image ?? "https://via.placeholder.com/150",
                        }}
                        style={styles.posterImage}
                      />
                      <Text style={styles.movieTitle} numberOfLines={1}>
                        {movie.title}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View
        style={[
          styles.bottomNav,
          { paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        <NavButton icon="home-outline" label="HOME" active />
        <NavButton icon="fast-food-outline" label="FOOD" />
        <NavButton icon="ticket-outline" label="TICKET" />
        <NavButton 
          icon="star-outline" 
          label="RATE FEED" 
          onPress={navigateToRateFeeds}
        />
      </View>
    </LinearGradient>
  );
}

/* ===========================
   NAV BUTTON COMPONENT
=========================== */
const NavButton = ({
  icon,
  label,
  active,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  active?: boolean;
  onPress?: () => void;
}) => (
  <TouchableOpacity style={styles.navItem} onPress={onPress}>
    <Ionicons
      name={icon}
      size={22}
      color={active ? "#FFD966" : "#aa8866"}
    />
    <Text
      style={[
        styles.navText,
        { color: active ? "#FFD966" : "#aa8866" },
      ]}
    >
      {label}
    </Text>
  </TouchableOpacity>
);

/* ===========================
   STYLES
=========================== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  headerRight: {
    flexDirection: "row",
    gap: 15,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    marginHorizontal: 20,
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 10,
  },
  searchInput: {
    marginLeft: 10,
    color: "#fff",
    flex: 1,
    paddingVertical: 5,
  },

  searchResultsInfo: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  searchResultsText: {
    color: "#FFD966",
    fontSize: 14,
    fontStyle: "italic",
  },

  sectionTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginHorizontal: 20,
    marginBottom: 15,
  },

  sliderContainer: {
    height: 200,
    marginBottom: 25,
  },
  slide: {
    width,
    height: "100%",
  },
  slideImage: {
    width: "90%",
    height: "100%",
    borderRadius: 15,
    alignSelf: "center",
  },
  comingSoonLabel: {
    position: "absolute",
    bottom: 16,
    left: 30,
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  movieGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 10,
  },
  movieCard: {
    width: "31%",
    marginBottom: 20,
  },
  posterImage: {
    width: "100%",
    height: 140,
    borderRadius: 12,
  },
  movieTitle: {
    color: "#fff",
    fontSize: 11,
    marginTop: 5,
    textAlign: "center",
  },

  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 10,
    backgroundColor: "#3A0000",
    borderTopWidth: 0.5,
    borderTopColor: "rgba(255,255,255,0.15)",
  },
  navItem: {
    alignItems: "center",
  },
  navText: {
    fontSize: 10,
    marginTop: 4,
  },

  loader: {
    marginTop: 50,
  },

  noResultsContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  noResultsText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 15,
  },
  noResultsSubtext: {
    color: "#aaa",
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
  clearSearchButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#FFD966",
    borderRadius: 20,
  },
  clearSearchButtonText: {
    color: "#4B0000",
    fontWeight: "bold",
  },
});