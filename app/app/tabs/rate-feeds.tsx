import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  Modal,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.4; // 40% of screen width
const CARD_MARGIN = 8;

/* ===========================
   SAMPLE DATA
=========================== */
const GENRES = [
  { id: 1, name: "Action" },
  { id: 2, name: "Drama" },
  { id: 3, name: "Comedy" },
  { id: 4, name: "Horror" },
  { id: 5, name: "Romance" },
  { id: 6, name: "Sci-Fi" },
];

const MOVIES = [
  {
    id: 1,
    title: "Inception",
    image: "https://via.placeholder.com/150x200",
    runtime: "2h 28min",
    genre: "Action",
    genre_id: 1,
  },
  {
    id: 2,
    title: "The Fantastic Four: First Steps",
    image: "https://via.placeholder.com/150x200",
    runtime: "2h 22min",
    genre: "Drama",
    genre_id: 2,
  },
  {
    id: 3,
    title: "Sunshine",
    image: "https://via.placeholder.com/150x200",
    runtime: "1h 53min",
    genre: "Comedy",
    genre_id: 3,
  },
  {
    id: 4,
    title: "Posthouse",
    image: "https://via.placeholder.com/150x200",
    runtime: "1h 52min",
    genre: "Horror",
    genre_id: 4,
  },
  {
    id: 5,
    title: "Weapons",
    image: "https://via.placeholder.com/150x200",
    runtime: "2h 3min",
    genre: "Romance",
    genre_id: 5,
  },
  {
    id: 6,
    title: "Exit 8",
    image: "https://via.placeholder.com/150x200",
    runtime: "2h 49min",
    genre: "Sci-Fi",
    genre_id: 6,
  },
  {
    id: 7,
    title: "DEMON SLAYER : INFINITY CASTLE",
    image: "https://via.placeholder.com/150x200",
    runtime: "1h 41min",
    genre: "Action",
    genre_id: 1,
  },
  {
    id: 8,
    title: "Detective Conan: One-Eyed Flashback",
    image: "https://via.placeholder.com/150x200",
    runtime: "2h 55min",
    genre: "Drama",
    genre_id: 2,
  },
  {
    id: 9,
    title: "Chainsaw Man - The Movie: Reze Arc",
    image: "https://via.placeholder.com/150x200",
    runtime: "2h 32min",
    genre: "Action",
    genre_id: 1,
  },
  {
    id: 10,
    title: "Good Boy",
    image: "https://via.placeholder.com/150x200",
    runtime: "2h 34min",
    genre: "Drama",
    genre_id: 2,
  },
];

const REVIEWS = [
  {
    id: 1,
    userName: "User 1",
    userInitials: "U1",
    rating: 5,
    movieTitle: "Inception",
    movieId: 1,
    genre: "Action",
    comment: "Absolutely mind-blowing! Christopher Nolan at his best. The visuals, the soundtrack, the concept - everything is perfect. A must-watch for every movie lover.",
    createdAt: "2024-03-15 14:30",
    images: ["https://via.placeholder.com/80x80"],
  },
  {
    id: 2,
    userName: "User 2",
    userInitials: "U2",
    rating: 4,
    movieTitle: "The Fantastic Four: First Steps",
    movieId: 2,
    genre: "Drama",
    comment: "A timeless classic about hope and friendship. Morgan Freeman and Tim Robbins deliver outstanding performances. The ending always brings tears to my eyes.",
    createdAt: "2024-03-14 10:15",
    images: [],
  },
  {
    id: 3,
    userName: "User 3",
    userInitials: "U3",
    rating: 3,
    movieTitle: "Sunshine",
    movieId: 3,
    genre: "Comedy",
    comment: "Funny movie with some memorable scenes. Perfect for a casual watch with friends. Not the best comedy ever but definitely entertaining.",
    createdAt: "2024-03-13 19:45",
    images: ["https://via.placeholder.com/80x80", "https://via.placeholder.com/80x80"],
  },
  {
    id: 4,
    userName: "User 4",
    userInitials: "U4",
    rating: 5,
    movieTitle: "Posthouse",
    movieId: 4,
    genre: "Horror",
    comment: "One of the scariest movies I've ever seen! The atmosphere, the jump scares, the storyline - everything works perfectly. Watched it with lights on!",
    createdAt: "2024-03-12 22:20",
    images: [],
  },
  {
    id: 5,
    userName: "User 5",
    userInitials: "U5",
    rating: 4,
    movieTitle: "Weapons",
    movieId: 5,
    genre: "Romance",
    comment: "A beautiful love story that will make you believe in true love. Ryan Gosling and Rachel McAdams have amazing chemistry. Bring tissues!",
    createdAt: "2024-03-11 16:00",
    images: ["https://via.placeholder.com/80x80"],
  },
  {
    id: 6,
    userName: "User 6",
    userInitials: "U6",
    rating: 5,
    movieTitle: "Exit 8",
    movieId: 6,
    genre: "Sci-Fi",
    comment: "A masterpiece of modern cinema. The scientific accuracy combined with emotional depth makes this film unforgettable. Hans Zimmer's score is perfection.",
    createdAt: "2024-03-10 12:30",
    images: ["https://via.placeholder.com/80x80"],
  },
  {
    id: 7,
    userName: "User 7",
    userInitials: "U7",
    rating: 4,
    movieTitle: "DEMON SLAYER : INFINITY CASTLE",
    movieId: 7,
    genre: "Action",
    comment: "Incredible action choreography! Keanu Reeves at his best. The world-building is surprisingly deep for an action movie. Can't wait for the next one.",
    createdAt: "2024-03-09 18:45",
    images: [],
  },
];

/* ===========================
   MAIN COMPONENT
=========================== */
export default function RateFeeds() {
  const router = useRouter();
  const movieScrollView = useRef(null);
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedRating, setSelectedRating] = useState("all");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [selectedImages, setSelectedImages] = useState([]);
  const [showLightbox, setShowLightbox] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [showMovieModal, setShowMovieModal] = useState(false);

  // Filter movies by genre
  const filteredMovies = MOVIES.filter(movie => 
    selectedGenre === "all" || movie.genre === selectedGenre
  );

  // Filter reviews
  const filteredReviews = REVIEWS.filter(review => {
    const genreMatch = selectedGenre === "all" || review.genre === selectedGenre;
    const ratingMatch = selectedRating === "all" || review.rating === parseInt(selectedRating);
    const movieMatch = !selectedMovie || review.movieId === selectedMovie.id;
    return genreMatch && ratingMatch && movieMatch;
  });

  // Handle movie selection
  const handleMovieSelect = (movie) => {
    if (selectedMovie?.id === movie.id) {
      setSelectedMovie(null);
      setShowReviewForm(false);
    } else {
      setSelectedMovie(movie);
      setShowReviewForm(true);
    }
  };

  // Handle image picker
  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImages([...selectedImages, ...result.assets]);
    }
  };

  // Remove selected image
  const removeImage = (index) => {
    const newImages = [...selectedImages];
    newImages.splice(index, 1);
    setSelectedImages(newImages);
  };

  // Render stars for rating
  const renderStars = (rating, interactive = false, onPress = null) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => interactive && onPress && onPress(i)}
          disabled={!interactive}
        >
          <Text style={[
            styles.star,
            i <= rating && styles.starActive,
            interactive && styles.starInteractive
          ]}>
            ★
          </Text>
        </TouchableOpacity>
      );
    }
    return <View style={styles.starRow}>{stars}</View>;
  };

  return (
    <LinearGradient colors={["#8B0000", "#1A0000"]} style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>RATE FEEDS</Text>
        <TouchableOpacity style={styles.profileBtn}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileInitials}>U8</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* GENRE FILTER */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>GENRES</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.genreScroll}>
            <TouchableOpacity
              style={[styles.genreChip, selectedGenre === "all" && styles.genreChipActive]}
              onPress={() => setSelectedGenre("all")}
            >
              <Text style={[styles.genreChipText, selectedGenre === "all" && styles.genreChipTextActive]}>
                All
              </Text>
            </TouchableOpacity>
            {GENRES.map((genre) => (
              <TouchableOpacity
                key={genre.id}
                style={[styles.genreChip, selectedGenre === genre.name && styles.genreChipActive]}
                onPress={() => setSelectedGenre(genre.name)}
              >
                <Text style={[styles.genreChipText, selectedGenre === genre.name && styles.genreChipTextActive]}>
                  {genre.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* MOVIES SECTION - Horizontal Scroll */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>NOW SHOWING</Text>
            {selectedMovie && (
              <TouchableOpacity 
                style={styles.clearSelection}
                onPress={() => {
                  setSelectedMovie(null);
                  setShowReviewForm(false);
                }}
              >
                <Text style={styles.clearSelectionText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {filteredMovies.length > 0 ? (
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              ref={movieScrollView}
              style={styles.moviesHorizontalScroll}
            >
              {filteredMovies.map((movie) => (
                <TouchableOpacity
                  key={movie.id}
                  style={[
                    styles.movieCardHorizontal,
                    selectedMovie?.id === movie.id && styles.movieCardSelected
                  ]}
                  onPress={() => handleMovieSelect(movie)}
                >
                  <Image source={{ uri: movie.image }} style={styles.movieImageHorizontal} />
                  <View style={styles.movieInfo}>
                    <Text style={styles.movieTitle} numberOfLines={1}>{movie.title}</Text>
                    <Text style={styles.movieRuntime}>{movie.runtime}</Text>
                    <View style={styles.movieGenreBadge}>
                      <Text style={styles.movieGenreText}>{movie.genre}</Text>
                    </View>
                  </View>
                  {selectedMovie?.id === movie.id && (
                    <View style={styles.selectedIndicator}>
                      <Ionicons name="checkmark-circle" size={24} color="#FFD966" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <Text style={styles.emptyText}>No movies found for this genre</Text>
          )}
        </View>

        {/* REVIEW FORM (shown when movie selected) */}
        {showReviewForm && selectedMovie && (
          <View style={styles.reviewForm}>
            <View style={styles.reviewFormHeader}>
              <Text style={styles.chosenMovie}>
                Rating: {selectedMovie.title}
              </Text>
              <TouchableOpacity onPress={() => setShowReviewForm(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            
            {renderStars(userRating, true, setUserRating)}
            
            <TextInput
              style={styles.reviewInput}
              placeholder="Share your experience..."
              placeholderTextColor="#aaa"
              multiline
              numberOfLines={3}
              value={reviewComment}
              onChangeText={setReviewComment}
            />
            
            {/* Image Upload */}
            <View style={styles.uploadSection}>
              <TouchableOpacity style={styles.uploadBtn} onPress={pickImages}>
                <Ionicons name="images" size={20} color="#fff" />
                <Text style={styles.uploadBtnText}>Add Photos</Text>
              </TouchableOpacity>
              
              {/* Image Previews */}
              {selectedImages.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previewsScroll}>
                  {selectedImages.map((image, index) => (
                    <View key={index} style={styles.previewWrapper}>
                      <Image source={{ uri: image.uri }} style={styles.previewImage} />
                      <TouchableOpacity style={styles.removePreview} onPress={() => removeImage(index)}>
                        <Ionicons name="close-circle" size={20} color="#ff4c4c" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              )}
            </View>
            
            <TouchableOpacity style={styles.submitBtn}>
              <Text style={styles.submitBtnText}>Post Review</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* RATING FILTER */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>FILTER BY RATING</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.ratingScroll}>
            <TouchableOpacity
              style={[styles.ratingFilterBtn, selectedRating === "all" && styles.ratingFilterBtnActive]}
              onPress={() => setSelectedRating("all")}
            >
              <Text style={[styles.ratingFilterText, selectedRating === "all" && styles.ratingFilterTextActive]}>
                All
              </Text>
            </TouchableOpacity>
            {[5, 4, 3, 2, 1].map((rating) => (
              <TouchableOpacity
                key={rating}
                style={[styles.ratingFilterBtn, selectedRating === rating.toString() && styles.ratingFilterBtnActive]}
                onPress={() => setSelectedRating(rating.toString())}
              >
                <Text style={[styles.ratingFilterText, selectedRating === rating.toString() && styles.ratingFilterTextActive]}>
                  {rating} ★
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* REVIEWS SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            REVIEWS {selectedMovie ? `for ${selectedMovie.title}` : ''}
            {filteredReviews.length > 0 && ` (${filteredReviews.length})`}
          </Text>
          
          {filteredReviews.length > 0 ? (
            filteredReviews.map((review) => (
              <View key={review.id} style={styles.feedCard}>
                <View style={styles.feedHeader}>
                  <View style={styles.feedAvatar}>
                    <Text style={styles.feedInitials}>{review.userInitials}</Text>
                  </View>
                  <View style={styles.feedUserInfo}>
                    <Text style={styles.feedUserName}>{review.userName}</Text>
                    <View style={styles.feedMeta}>
                      {renderStars(review.rating)}
                    </View>
                  </View>
                </View>
                
                <View style={styles.feedBadges}>
                  <View style={styles.genreBadge}>
                    <Ionicons name="film" size={10} color="#fff" />
                    <Text style={styles.badgeText}> {review.movieTitle}</Text>
                  </View>
                  <View style={styles.dateBadge}>
                    <Ionicons name="time" size={10} color="#fff" />
                    <Text style={styles.badgeText}> {review.createdAt}</Text>
                  </View>
                </View>
                
                <Text style={styles.feedComment}>{review.comment}</Text>
                
                {review.images.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.reviewImages}>
                    {review.images.map((img, index) => (
                      <TouchableOpacity
                        key={index}
                        onPress={() => {
                          setLightboxImage(img);
                          setShowLightbox(true);
                        }}
                      >
                        <Image source={{ uri: img }} style={styles.reviewImage} />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="chatbubble-outline" size={40} color="rgba(255,255,255,0.3)" />
              <Text style={styles.emptyText}>No reviews match your filters</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Lightbox Modal */}
      <Modal visible={showLightbox} transparent={true} animationType="fade">
        <View style={styles.lightboxOverlay}>
          <TouchableOpacity style={styles.lightboxClose} onPress={() => setShowLightbox(false)}>
            <Ionicons name="close" size={30} color="#fff" />
          </TouchableOpacity>
          {lightboxImage && (
            <Image source={{ uri: lightboxImage }} style={styles.lightboxImage} />
          )}
        </View>
      </Modal>

      {/* Movie Selection Modal */}
      <Modal visible={showMovieModal} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="alert-circle" size={50} color="#640000" />
            <Text style={styles.modalText}>You need to choose a movie first.</Text>
            <TouchableOpacity style={styles.modalBtn} onPress={() => setShowMovieModal(false)}>
              <Text style={styles.modalBtnText}>Go to Movies</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

/* ===========================
   STYLES
=========================== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    color: "#FFD966",
    fontSize: 24,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  profileBtn: {
    width: 40,
    height: 40,
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#cc0000",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  profileInitials: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  content: {
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    color: "#FFD966",
    fontWeight: "bold",
    fontSize: 16,
    paddingBottom: 7,
  },
  clearSelection: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  clearSelectionText: {
    color: "#fff",
    fontSize: 12,
  },
  
  // Genre chips
  genreScroll: {
    flexDirection: "row",
  },
  genreChip: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "transparent",
  },
  genreChipActive: {
    backgroundColor: "#FFD966",
    borderColor: "#fff",
  },
  genreChipText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  genreChipTextActive: {
    color: "#8B0000",
  },

  // Movies horizontal scroll
  moviesHorizontalScroll: {
    flexDirection: "row",
  },
  movieCardHorizontal: {
    width: CARD_WIDTH,
    backgroundColor: "#1e1e1e",
    borderRadius: 12,
    marginRight: CARD_MARGIN,
    borderWidth: 2,
    borderColor: "transparent",
    overflow: "hidden",
  },
  movieCardSelected: {
    borderColor: "#FFD966",
  },
  movieImageHorizontal: {
    width: "100%",
    height: 150,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  movieInfo: {
    padding: 10,
  },
  movieTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
  },
  movieRuntime: {
    color: "#aaa",
    fontSize: 12,
    marginBottom: 6,
  },
  movieGenreBadge: {
    backgroundColor: "#cc0000",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  movieGenreText: {
    color: "#fff",
    fontSize: 10,
  },
  selectedIndicator: {
    position: "absolute",
    top: 8,
    right: 8,
  },

  // Review form
  reviewForm: {
    backgroundColor: "#3a3a3a",
    borderRadius: 12,
    padding: 15,
    marginBottom: 25,
    borderWidth: 2,
    borderColor: "#ff4c4c",
  },
  reviewFormHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  chosenMovie: {
    color: "#FFD966",
    fontWeight: "bold",
    fontSize: 16,
    flex: 1,
  },
  starRow: {
    flexDirection: "row",
    gap: 5,
    marginBottom: 12,
  },
  star: {
    fontSize: 28,
    color: "#777",
  },
  starActive: {
    color: "#FFD966",
  },
  starInteractive: {
    cursor: "pointer",
  },
  reviewInput: {
    backgroundColor: "#2a2a2a",
    color: "#fff",
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#555",
    fontSize: 14,
  },
  uploadSection: {
    marginBottom: 12,
  },
  uploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4c9aff",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignSelf: "flex-start",
    gap: 6,
    marginBottom: 8,
  },
  uploadBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  previewsScroll: {
    flexDirection: "row",
    marginTop: 8,
  },
  previewWrapper: {
    position: "relative",
    marginRight: 8,
  },
  previewImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#4c9aff",
  },
  removePreview: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: "transparent",
  },
  submitBtn: {
    backgroundColor: "#ff4c4c",
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: "center",
  },
  submitBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  // Rating filter
  ratingScroll: {
    flexDirection: "row",
  },
  ratingFilterBtn: {
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  ratingFilterBtnActive: {
    backgroundColor: "#fff",
  },
  ratingFilterText: {
    color: "#ddd",
    fontWeight: "600",
    fontSize: 14,
  },
  ratingFilterTextActive: {
    color: "#8B0000",
  },

  // Feed cards
  feedCard: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
  },
  feedHeader: {
    flexDirection: "row",
    marginBottom: 8,
    gap: 10,
  },
  feedAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#cc0000",
    justifyContent: "center",
    alignItems: "center",
  },
  feedInitials: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  feedUserInfo: {
    flex: 1,
  },
  feedUserName: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
    marginBottom: 4,
  },
  feedMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  feedBadges: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
    flexWrap: "wrap",
  },
  genreBadge: {
    backgroundColor: "rgba(85,85,85,0.8)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  dateBadge: {
    backgroundColor: "rgba(85,85,85,0.8)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
  },
  feedComment: {
    color: "#eee",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  reviewImages: {
    flexDirection: "row",
  },
  reviewImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 8,
  },

  // Empty state
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 30,
  },
  emptyText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
  },

  // Lightbox
  lightboxOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  lightboxClose: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    padding: 8,
  },
  lightboxImage: {
    width: width * 0.9,
    height: width * 1.2,
    resizeMode: "contain",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 30,
    alignItems: "center",
    width: "80%",
  },
  modalText: {
    color: "#000",
    fontWeight: "bold",
    marginVertical: 15,
    fontSize: 16,
    textAlign: "center",
  },
  modalBtn: {
    backgroundColor: "#640000",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
    marginTop: 5,
  },
  modalBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
});