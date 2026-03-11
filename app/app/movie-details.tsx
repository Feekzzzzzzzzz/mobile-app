import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Dimensions,
  Animated,
  PanResponder,
  ScrollView,
  FlatList,
  Alert,
  Modal,
} from "react-native";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

/* ===========================
   TYPES
=========================== */
type Movie = {
  id: number;
  title: string;
  image: string | null;
  runtime: number;
  status: string;
  description: string;
  trailer: string | null;
  director: string | null;
  director_image: string | null;
  cast: string | null;
  cast_image: string | null;
};

type Cinema = {
  id: number;
  cinema_number: string;
};

type Schedule = {
  id: number;
  movie_id: number;
  cinema_id: number;
  show_date: string;
  show_time: string;
  available_seats: number;
};

type ShowtimeGroup = {
  date: string;
  times: {
    time: string;
    cinema: string;
    cinema_id: number;
    schedule_id: number;
    available_seats: number;
  }[];
};

/* ===========================
   CONSTANTS
=========================== */
const { height, width } = Dimensions.get("window");

const POSTER_HEIGHT = height * 0.75;
const COLLAPSED_Y = height * 0.65;
const EXPANDED_Y = height * 0.18;

// API Configuration - Use consistent IP
const API_BASE_URL = "http://192.168.100.15:3000";
const API_URL = "http://192.168.100.15:3000/api/movies";

// Helper function to format date
const formatShowDate = (dateString: string): string => {
  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  // Reset time part for comparison
  today.setHours(0, 0, 0, 0);
  tomorrow.setHours(0, 0, 0, 0);
  const showDate = new Date(date);
  showDate.setHours(0, 0, 0, 0);
  
  if (showDate.getTime() === today.getTime()) {
    return `TODAY, ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}`;
  } else if (showDate.getTime() === tomorrow.getTime()) {
    return `TOMORROW, ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}`;
  } else {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    }).toUpperCase();
  }
};

// Helper function to convert 24-hour time to 12-hour format
const convertTo12HourFormat = (time24: string): string => {
  // Handle time strings that might include seconds
  const timePart = time24.substring(0, 5); // Get HH:MM format
  const [hours, minutes] = timePart.split(':').map(Number);
  
  const period = hours >= 12 ? 'PM' : 'AM';
  let hours12 = hours % 12;
  hours12 = hours12 === 0 ? 12 : hours12; // Convert 0 to 12 for 12 AM
  
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
};

/* ===========================
   COMPONENT
=========================== */
export default function MovieDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"details" | "showtime">("details");
  const [castImages, setCastImages] = useState<string[]>([]);
  const [selectedShowtime, setSelectedShowtime] = useState<{
    date: string;
    time: string;
    cinema: string;
    cinema_id: number;
    schedule_id: number;
    available_seats: number;
  } | null>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [directorImageError, setDirectorImageError] = useState(false);

  // New states for showtimes
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [showtimeGroups, setShowtimeGroups] = useState<ShowtimeGroup[]>([]);
  const [loadingShowtimes, setLoadingShowtimes] = useState(false);

  // Alert modal states
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");

  const translateY = useRef(new Animated.Value(COLLAPSED_Y)).current;
  const lastOffsetY = useRef(COLLAPSED_Y);
  const scrollViewRef = useRef<ScrollView>(null);

  /* ===========================
     CUSTOM ALERT FUNCTION
  =========================== */
  const showCustomAlert = (title: string, message: string) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertVisible(true);
  };

  /* ===========================
     FETCH MOVIE
  =========================== */
  useEffect(() => {
    if (!id) return;

    const fetchMovie = async () => {
      try {
        const res = await fetch(`${API_URL}/${id}`);
        const data = await res.json();
        setMovie(data);
        
        // Parse cast images if they exist
        if (data.cast_image) {
          setCastImages(data.cast_image.split(',').map((img: string) => img.trim()));
        }
      } catch (err) {
        console.error("Error fetching movie:", err);
        showCustomAlert("Error", "Failed to load movie details");
      } finally {
        setLoading(false);
      }
    };

    fetchMovie();
  }, [id]);

  /* ===========================
     FETCH CINEMAS AND SCHEDULES
  =========================== */
  useEffect(() => {
    const fetchShowtimeData = async () => {
      if (!id) return;
      
      setLoadingShowtimes(true);
      try {
        // Fetch cinemas
        const cinemasRes = await fetch(`${API_BASE_URL}/api/cinemas`);
        const cinemasData = await cinemasRes.json();
        setCinemas(cinemasData);

        // Fetch schedules for this movie
        const schedulesRes = await fetch(`${API_BASE_URL}/api/schedules?movie_id=${id}`);
        const schedulesData = await schedulesRes.json();
        setSchedules(schedulesData);

        // Group schedules by date
        const grouped = groupSchedulesByDate(schedulesData, cinemasData);
        setShowtimeGroups(grouped);
      } catch (err) {
        console.error("Error fetching showtimes:", err);
        showCustomAlert("Error", "Failed to load showtimes");
      } finally {
        setLoadingShowtimes(false);
      }
    };

    if (movie) {
      fetchShowtimeData();
    }
  }, [id, movie]);

  /* ===========================
     GROUP SCHEDULES BY DATE
  =========================== */
  const groupSchedulesByDate = (schedules: Schedule[], cinemas: Cinema[]): ShowtimeGroup[] => {
    const groups: { [key: string]: ShowtimeGroup } = {};

    schedules.forEach(schedule => {
      const date = schedule.show_date;
      const cinema = cinemas.find(c => c.id === schedule.cinema_id);
      
      if (!cinema) return;

      if (!groups[date]) {
        groups[date] = {
          date: formatShowDate(date),
          times: []
        };
      }

      groups[date].times.push({
        time: schedule.show_time.substring(0, 5), // Format HH:MM
        cinema: cinema.cinema_number,
        cinema_id: cinema.id,
        schedule_id: schedule.id,
        available_seats: schedule.available_seats
      });
    });

    // Sort times within each date
    Object.keys(groups).forEach(date => {
      groups[date].times.sort((a, b) => a.time.localeCompare(b.time));
    });

    // Sort dates
    return Object.values(groups).sort((a, b) => {
      const dateA = new Date(Object.keys(groups).find(key => groups[key] === a) || '');
      const dateB = new Date(Object.keys(groups).find(key => groups[key] === b) || '');
      return dateA.getTime() - dateB.getTime();
    });
  };

  /* ===========================
     OPEN TRAILER
  =========================== */
  const openTrailer = async () => {
    if (!movie?.trailer) {
      showCustomAlert("No Trailer", "Trailer is not available for this movie.");
      return;
    }

    let url = movie.trailer;
    
    if (!url.startsWith("http")) {
      if (url.includes('youtube.com') || url.includes('youtu.be')) {
        // Already a YouTube URL, keep as is
      } else if (url.match(/^[a-zA-Z0-9_-]{11}$/)) {
        url = `https://www.youtube.com/watch?v=${url}`;
      } else {
        url = `https://${url}`;
      }
    }

    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        const youtubeUrl = `vnd.youtube://${url.split('=')[1] || url}`;
        const canOpenYouTube = await Linking.canOpenURL(youtubeUrl);
        if (canOpenYouTube) {
          await Linking.openURL(youtubeUrl);
        } else {
          showCustomAlert("Cannot Open", "Unable to open the trailer URL");
        }
      }
    } catch (error) {
      console.error("Error opening URL:", error);
      showCustomAlert("Error", "Failed to open trailer");
    }
  };

  /* ===========================
     SNAP SHEET
  =========================== */
  const snapTo = (value: number) => {
    lastOffsetY.current = value;
    Animated.spring(translateY, {
      toValue: value,
      useNativeDriver: true,
      tension: 80,
      friction: 14,
    }).start();
  };

  /* ===========================
     PAN RESPONDER
  =========================== */
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 5,

      onPanResponderMove: (_, g) => {
        const newY = lastOffsetY.current + g.dy;
        if (newY >= EXPANDED_Y && newY <= COLLAPSED_Y) {
          translateY.setValue(newY);
        }
      },

      onPanResponderRelease: (_, g) => {
        if (g.dy < -80) snapTo(EXPANDED_Y);
        else if (g.dy > 80) snapTo(COLLAPSED_Y);
        else snapTo(lastOffsetY.current);
      },
    })
  ).current;

  /* ===========================
     HANDLE BOOK NOW
  =========================== */
  const handleBookNow = () => {
    if (activeTab === "details") {
      // If on details tab, just switch to showtime tab
      setActiveTab("showtime");
      // Show styled alert
      showCustomAlert("Select Showtime", "Please select a date and time to continue");
    } else if (activeTab === "showtime") {
      // If on showtime tab, check if a showtime is selected
      if (selectedShowtime) {
        router.push({
          pathname: "/app/seat-selection",
          params: {
            movieId: movie?.id,
            movieTitle: movie?.title,
            date: selectedShowtime.date,
            time: selectedShowtime.time,
            cinema: selectedShowtime.cinema,
            cinema_id: selectedShowtime.cinema_id,
            schedule_id: selectedShowtime.schedule_id,
            available_seats: selectedShowtime.available_seats,
          },
        });
      } else {
        showCustomAlert("Select Showtime", "Please select a showtime first");
      }
    }
  };

  /* ===========================
     SCROLL TO TOP WHEN TAB CHANGES
  =========================== */
  useEffect(() => {
    if (activeTab === "showtime" && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: 0, animated: true });
    }
  }, [activeTab]);

  /* ===========================
     RENDER CAST ITEM
  =========================== */
  const renderCastItem = ({ item, index }: { item: string; index: number }) => {
    const castName = movie?.cast?.split(',')[index]?.trim() || `Cast ${index + 1}`;
    
    const imageUrl = item.startsWith('http') 
      ? item 
      : `${API_BASE_URL}/uploads/${item.trim()}`;
    
    const hasError = imageErrors[`cast-${index}`];

    return (
      <View style={styles.castItem}>
        {!hasError ? (
          <Image 
            source={{ uri: imageUrl }} 
            style={styles.castImage}
            onError={() => setImageErrors(prev => ({ ...prev, [`cast-${index}`]: true }))}
          />
        ) : (
          <View style={[styles.castImage, styles.placeholderImage]}>
            <Text style={styles.placeholderText}>
              {castName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={styles.castName} numberOfLines={2}>{castName}</Text>
      </View>
    );
  };

  /* ===========================
     RENDER SHOWTIME ITEM - FIXED: Removed fragment and ensured all text is wrapped
  =========================== */
  const renderShowtimeItem = ({ item }: { item: ShowtimeGroup }) => {
    return (
      <View style={styles.showtimeDateSection}>
        <Text style={styles.showtimeDate}>{item.date}</Text>
        <View style={styles.showtimeGrid}>
          {item.times.map((show, index) => {
            const isSelected = selectedShowtime?.date === item.date && 
                             selectedShowtime?.time === show.time &&
                             selectedShowtime?.cinema === show.cinema;
            
            return (
              <TouchableOpacity
                key={`${show.time}-${show.cinema}-${index}`}
                style={[
                  styles.showtimeCard,
                  isSelected && styles.selectedShowtimeCard,
                  show.available_seats === 0 && styles.soldOutCard
                ]}
                onPress={() => {
                  if (show.available_seats > 0) {
                    setSelectedShowtime({
                      date: item.date,
                      time: show.time,
                      cinema: show.cinema,
                      cinema_id: show.cinema_id,
                      schedule_id: show.schedule_id,
                      available_seats: show.available_seats
                    });
                  } else {
                    showCustomAlert("Sold Out", "This showtime is fully booked");
                  }
                }}
                disabled={show.available_seats === 0}
              >
                <View>
                  <Text style={[
                    styles.showtimeTime,
                    isSelected && styles.selectedShowtimeText,
                    show.available_seats === 0 && styles.soldOutText
                  ]}>{convertTo12HourFormat(show.time)}</Text>
                  <Text style={[
                    styles.showtimeCinema,
                    isSelected && styles.selectedShowtimeText,
                    show.available_seats === 0 && styles.soldOutText
                  ]}>{show.cinema}</Text>
                  {show.available_seats > 0 && show.available_seats < 20 && (
                    <Text style={styles.lowSeatsText}>
                      {show.available_seats} seats left
                    </Text>
                  )}
                  {show.available_seats === 0 && (
                    <Text style={styles.soldOutText}>Sold Out</Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  /* ===========================
     LOADING / ERROR
  =========================== */
  if (loading) {
    return (
      <LinearGradient colors={["#8B0000", "#1A0000"]} style={styles.container}>
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#FFD966" />
        </View>
      </LinearGradient>
    );
  }

  if (!movie) {
    return (
      <LinearGradient colors={["#8B0000", "#1A0000"]} style={styles.container}>
        <View style={styles.loader}>
          <Text style={{ color: "#FFD966" }}>Movie not found</Text>
        </View>
      </LinearGradient>
    );
  }

  const posterUrl = movie.image 
    ? (movie.image.startsWith('http') ? movie.image : `${API_BASE_URL}/uploads/${movie.image}`)
    : '';

  const directorImageUrl = movie.director_image
    ? (movie.director_image.startsWith('http') ? movie.director_image : `${API_BASE_URL}/uploads/${movie.director_image}`)
    : null;

  /* ===========================
     UI
  =========================== */
  return (
    <LinearGradient colors={["#8B0000", "#1A0000"]} style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Custom Alert Modal */}
      <Modal
        transparent={true}
        visible={alertVisible}
        animationType="fade"
        onRequestClose={() => setAlertVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{alertTitle}</Text>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.modalMessage}>{alertMessage}</Text>
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => setAlertVisible(false)}
              >
                <Text style={styles.modalButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backText}>‹</Text>
      </TouchableOpacity>

      <Image 
        source={{ uri: posterUrl }} 
        style={styles.poster}
        onError={() => console.log("Poster failed to load")}
      />

      <Animated.View
        style={[styles.sheet, { transform: [{ translateY }] }]}
        {...panResponder.panHandlers}
      >
        <View style={styles.handle} />

        {movie.trailer && (
          <TouchableOpacity
            style={styles.trailerBtn}
            onPress={openTrailer}
          >
            <Text style={styles.trailerText}>▶ PLAY TRAILER</Text>
          </TouchableOpacity>
        )}

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "details" && styles.activeTab]}
            onPress={() => setActiveTab("details")}
          >
            <Text style={styles.tabText}>DETAILS</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === "showtime" && styles.activeTab]}
            onPress={() => setActiveTab("showtime")}
          >
            <Text style={styles.tabText}>SHOWTIME</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            activeTab === "showtime" && styles.showtimeScrollContent
          ]}
        >
          {activeTab === "details" && (
            <View>
              <Text style={styles.title}>{movie.title}</Text>

              <Text style={styles.meta}>
                {movie.runtime} mins • {movie.status}
              </Text>

              {movie.director && (
                <View>
                  <Text style={styles.section}>DIRECTOR</Text>
                  <View style={styles.directorContainer}>
                    {directorImageUrl && !directorImageError ? (
                      <Image 
                        source={{ uri: directorImageUrl }} 
                        style={styles.directorImage}
                        onError={() => setDirectorImageError(true)}
                      />
                    ) : directorImageUrl ? (
                      <View style={[styles.directorImage, styles.placeholderImage]}>
                        <Text style={styles.placeholderText}>
                          {movie.director.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                    ) : null}
                    <Text style={styles.directorName}>{movie.director}</Text>
                  </View>
                </View>
              )}

              {movie.cast && (
                <View>
                  <Text style={[styles.section, { marginTop: 14 }]}>
                    CAST
                  </Text>
                  {castImages.length > 0 ? (
                    <FlatList
                      data={castImages}
                      renderItem={renderCastItem}
                      keyExtractor={(item, index) => `cast-${index}`}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.castList}
                    />
                  ) : (
                    <View>
                      {movie.cast.split(",").map((actor, i) => (
                        <Text key={i} style={styles.description}>
                          • {actor.trim()}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              )}

              <Text style={[styles.section, { marginTop: 16 }]}>
                DESCRIPTION
              </Text>
              <Text style={styles.description}>{movie.description}</Text>

              <TouchableOpacity 
                style={styles.bookBtn}
                onPress={handleBookNow}
              >
                <Text style={styles.bookText}>BOOK NOW</Text>
              </TouchableOpacity>
            </View>
          )}

          {activeTab === "showtime" && (
            <View>
              <Text style={styles.section}>SELECT DATE & TIME</Text>
              
              {loadingShowtimes ? (
                <View style={styles.showtimeLoader}>
                  <ActivityIndicator size="large" color="#C00000" />
                </View>
              ) : showtimeGroups.length > 0 ? (
                <View>
                  <FlatList
                    data={showtimeGroups}
                    renderItem={renderShowtimeItem}
                    keyExtractor={(item, index) => `showtime-${index}`}
                    scrollEnabled={false}
                    showsVerticalScrollIndicator={false}
                  />

                  {selectedShowtime && (
                    <View style={styles.selectedInfo}>
                      <Text style={styles.selectedInfoText}>
                        Selected: {selectedShowtime.date} • {convertTo12HourFormat(selectedShowtime.time)} • {selectedShowtime.cinema}
                      </Text>
                      <Text style={styles.seatsAvailableText}>
                        {selectedShowtime.available_seats} seats available
                      </Text>
                    </View>
                  )}

                  <TouchableOpacity 
                    style={[
                      styles.bookBtn,
                      !selectedShowtime && styles.bookBtnDisabled
                    ]}
                    onPress={handleBookNow}
                  >
                    <Text style={styles.bookText}>
                      {selectedShowtime ? "PROCEED TO BOOKING" : "BOOK NOW"}
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.noShowtimesContainer}>
                  <Text style={styles.noShowtimesText}>
                    No showtimes available for this movie
                  </Text>
                </View>
              )}
              
              <View style={styles.extraBottomPadding} />
            </View>
          )}
        </ScrollView>
      </Animated.View>
    </LinearGradient>
  );
}

/* ===========================
   STYLES
=========================== */
const styles = StyleSheet.create({
  container: { flex: 1 },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  showtimeLoader: {
    padding: 40,
    alignItems: "center",
  },

  backBtn: { position: "absolute", top: 40, left: 20, zIndex: 10 },
  backText: { fontSize: 30, color: "#000", backgroundColor: "#fff", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 2, overflow: "hidden" },

  poster: {
    width: "100%",
    height: POSTER_HEIGHT,
  },

  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    height,
    backgroundColor: "#FFF1B0",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },

  handle: {
    width: 50,
    height: 5,
    backgroundColor: "#C8B560",
    borderRadius: 10,
    alignSelf: "center",
    marginVertical: 10,
  },

  trailerBtn: {
    alignSelf: "center",
    backgroundColor: "#C00000",
    paddingHorizontal: 26,
    paddingVertical: 10,
    borderRadius: 25,
    marginBottom: 10,
  },

  trailerText: {
    color: "#fff",
    fontWeight: "bold",
  },

  tabs: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#E0C878",
  },

  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },

  activeTab: {
    backgroundColor: "#FFD38A",
  },

  tabText: {
    fontWeight: "bold",
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 20,
  },

  showtimeScrollContent: {
    flexGrow: 1,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#000000",
  },

  meta: {
    marginTop: 6,
    marginBottom: 16,
    color: "#666",
  },

  section: {
    fontWeight: "bold",
    marginBottom: 6,
    color: "#000000",
  },

  description: {
    lineHeight: 22,
    color: "#333",
  },

  directorContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    backgroundColor: "#FFF5D0",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E0C878",
  },

  directorImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },

  directorName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },

  castList: {
    paddingVertical: 10,
  },

  castItem: {
    alignItems: "center",
    marginRight: 15,
    width: 80,
  },

  castImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 5,
    backgroundColor: "#E0C878",
  },

  placeholderImage: {
    backgroundColor: "#C8B560",
    justifyContent: "center",
    alignItems: "center",
  },

  placeholderText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },

  castName: {
    fontSize: 11,
    textAlign: "center",
    color: "#333",
  },

  showtimeDateSection: {
    marginBottom: 20,
  },

  showtimeDate: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#8B0000",
    marginBottom: 10,
  },

  showtimeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  showtimeCard: {
    backgroundColor: "#FFF5D0",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0C878",
    minWidth: (width - 70) / 3,
  },

  selectedShowtimeCard: {
    backgroundColor: "#C00000",
    borderColor: "#8B0000",
  },

  soldOutCard: {
    backgroundColor: "#E0E0E0",
    borderColor: "#999",
    opacity: 0.6,
  },

  showtimeTime: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
  },

  showtimeCinema: {
    fontSize: 10,
    color: "#666",
    textAlign: "center",
    marginTop: 2,
  },

  selectedShowtimeText: {
    color: "#fff",
  },

  soldOutText: {
    fontSize: 9,
    color: "#999",
    textAlign: "center",
    marginTop: 2,
  },

  lowSeatsText: {
    fontSize: 9,
    color: "#C00000",
    textAlign: "center",
    marginTop: 2,
  },

  selectedInfo: {
    backgroundColor: "#FFD38A",
    padding: 12,
    borderRadius: 8,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: "#E0C878",
  },

  selectedInfoText: {
    color: "#333",
    fontWeight: "500",
    textAlign: "center",
  },

  seatsAvailableText: {
    color: "#C00000",
    fontSize: 12,
    textAlign: "center",
    marginTop: 4,
  },

  bookBtn: {
    backgroundColor: "#C00000",
    marginTop: 30,
    borderRadius: 20,
    paddingVertical: 12,
    alignItems: "center",
  },

  bookBtnDisabled: {
    backgroundColor: "#999",
    opacity: 0.6,
  },

  bookText: {
    color: "#fff",
    fontWeight: "bold",
  },

  extraBottomPadding: {
    height: 200,
  },

  noShowtimesContainer: {
    padding: 40,
    alignItems: "center",
  },

  noShowtimesText: {
    color: "#666",
    fontSize: 16,
    textAlign: "center",
  },

  // Custom Alert Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContent: {
    width: width * 0.85,
    backgroundColor: "#FFF1B0",
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#C00000",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },

  modalHeader: {
    backgroundColor: "#C00000",
    padding: 16,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#8B0000",
  },

  modalTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  modalBody: {
    padding: 24,
    alignItems: "center",
    minHeight: 100,
  },

  modalMessage: {
    color: "#333",
    fontSize: 16,
    textAlign: "center",
    lineHeight: 22,
    paddingTop: 22,
  },

  modalFooter: {
    padding: 16,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#E0C878",
  },

  modalButton: {
    backgroundColor: "#C00000",
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 120,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#8B0000",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },

  modalButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
});