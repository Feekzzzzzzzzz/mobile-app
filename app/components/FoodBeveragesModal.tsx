import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Modal,
  Animated,
  ActivityIndicator,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const { width, height } = Dimensions.get("window");

/* ===========================
   TYPES
=========================== */
type FoodItem = {
  id: number;
  name: string;
  price: number | string;
  category_id: number;
  category_name: string;
  description?: string;
  image_path?: string | null;
  quantity: number;
};

type FoodCategory = {
  id: number;
  name: string;
  image_path?: string | null;
};

type FoodBeveragesModalProps = {
  visible: boolean;
  onClose: () => void;
  onProceedToPayment: (selectedFoods: FoodItem[]) => void;
  onTicketOnly: () => void;
  apiBaseUrl: string;
  selectedSeatsCount: number;
  ticketPrice: number;
};

/* ===========================
   MAIN COMPONENT
=========================== */
export default function FoodBeveragesModal({
  visible,
  onClose,
  onProceedToPayment,
  onTicketOnly,
  apiBaseUrl,
  selectedSeatsCount,
  ticketPrice,
}: FoodBeveragesModalProps) {
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [foodCategories, setFoodCategories] = useState<FoodCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const slideAnim = useRef(new Animated.Value(height)).current;

  /* ===========================
     ANIMATION
  =========================== */
  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    }
  }, [visible]);

  /* ===========================
     FETCH FOOD DATA
  =========================== */
  const fetchFoodCategories = async () => {
    setLoadingCategories(true);
    setError(null);
    try {
      console.log('Fetching categories from:', `${apiBaseUrl}/api/food-categories`);
      const response = await fetch(`${apiBaseUrl}/api/food-categories`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Categories received:', data);
      
      setFoodCategories(data);
      if (data.length > 0) {
        setSelectedCategory(data[0].id);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Failed to load food categories');
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchFoodItems = async (categoryId: number) => {
    setLoading(true);
    setError(null);
    try {
      console.log(`Fetching foods for category ${categoryId}...`);
      const response = await fetch(`${apiBaseUrl}/api/foods/category/${categoryId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Foods received:', data);
      
      // Parse price to number and add quantity
      const itemsWithQuantity = data.map((item: any) => ({
        ...item,
        price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
        quantity: 0
      }));
      
      setFoodItems(itemsWithQuantity);
    } catch (err) {
      console.error('Error fetching foods:', err);
      setError('Failed to load food items');
    } finally {
      setLoading(false);
    }
  };

  // Fetch food data when modal opens
  useEffect(() => {
    if (visible) {
      fetchFoodCategories();
    }
  }, [visible]);

  // Fetch food items when category changes
  useEffect(() => {
    if (selectedCategory) {
      fetchFoodItems(selectedCategory);
    }
  }, [selectedCategory]);

  /* ===========================
     UTILITY FUNCTIONS
  =========================== */
  const updateFoodQuantity = (itemId: number, increment: boolean) => {
    setFoodItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const newQuantity = increment ? item.quantity + 1 : Math.max(0, item.quantity - 1);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const getFilteredFoodItems = () => {
    if (!selectedCategory) return foodItems;
    return foodItems.filter(item => item.category_id === selectedCategory);
  };

  const getTotalItems = (): number => {
    return foodItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getSelectedFoodItems = () => {
    return foodItems.filter(item => item.quantity > 0);
  };

  const calculateFoodTotal = (): number => {
    return foodItems.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);
  };

  const calculateTotalPrice = (): number => {
    const ticketTotal = selectedSeatsCount * ticketPrice;
    const foodTotal = calculateFoodTotal();
    return ticketTotal + foodTotal;
  };

  /* ===========================
     HANDLERS
  =========================== */
  const handleClose = () => {
    // Animate out before closing
    Animated.timing(slideAnim, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      onClose();
      // Reset states after animation
      setFoodCategories([]);
      setFoodItems([]);
      setSelectedCategory(null);
      setError(null);
    });
  };

  const handleProceedToPayment = () => {
    handleClose();
    onProceedToPayment(foodItems);
  };

  const handleTicketOnly = () => {
    handleClose();
    onTicketOnly();
  };

  /* ===========================
     RENDER
  =========================== */
  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.foodOverlay}>
        <Animated.View
          style={[
            styles.foodContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* HEADER with gradient */}
          <LinearGradient 
            colors={["#8B0000", "#5d0202"]} 
            style={styles.foodHeader}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleClose}
            >
              <Text style={styles.backArrow}>‹</Text>
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>Add Food & Drinks</Text>
              <Text style={styles.headerSubtitle}>Enhance your movie experience</Text>
            </View>
          </LinearGradient>

          {/* IMPROVED FOOD SECTION HEADER */}
          <View style={styles.foodSectionHeader}>
            <View style={styles.foodHeaderTopRow}>
              <View style={styles.foodHeaderIconContainer}>
                <Text style={styles.foodHeaderIcon}>🍿</Text>
              </View>
              <View style={styles.foodHeaderTitleContainer}>
                <Text style={styles.foodSectionTitle}>FOOD & BEVERAGES</Text>
              </View>
            </View>
            
            <Text style={styles.foodSectionSubtitle}>
              Make your movie experience extra special with our snacks and drinks
            </Text>
          </View>

          {/* CATEGORIES FROM BACKEND */}
          {loadingCategories ? (
            <View style={styles.categoryLoadingContainer}>
              <ActivityIndicator size="small" color="#8B0000" />
              <Text style={styles.categoryLoadingText}>Loading categories...</Text>
            </View>
          ) : (
            <View style={styles.categorySection}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryScroll}
              >
                {foodCategories.map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryChip,
                      selectedCategory === category.id && styles.selectedCategoryChip
                    ]}
                    onPress={() => setSelectedCategory(category.id)}
                  >
                    <Text style={[
                      styles.categoryChipText,
                      selectedCategory === category.id && styles.selectedCategoryChipText
                    ]}>{category.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* LOADING INDICATOR */}
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#8B0000" />
              <Text style={styles.loadingText}>Loading delicious items...</Text>
            </View>
          )}

          {/* ERROR MESSAGE */}
          {error && !loading && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity 
                style={styles.retryButton}
                onPress={() => {
                  if (selectedCategory) {
                    fetchFoodItems(selectedCategory);
                  } else {
                    fetchFoodCategories();
                  }
                }}
              >
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* FOOD ITEMS GRID */}
          {!loading && !error && !loadingCategories && (
            <ScrollView 
              style={styles.foodScroll}
              contentContainerStyle={styles.foodGrid}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.foodRow}>
                {getFilteredFoodItems().map(item => (
                  <View key={item.id} style={styles.foodCard}>
                    {item.image_path && (
                      <Image 
                        source={{ uri: item.image_path }}
                        style={styles.foodImage}
                        resizeMode="cover"
                      />
                    )}
                    <View style={styles.foodContent}>
                      <Text style={styles.foodName}>{item.name}</Text>
                      
                      <View style={styles.foodDetails}>
                        <Text style={styles.foodPrice}>₱{Number(item.price).toFixed(2)}</Text>
                        
                        <View style={styles.qtyRow}>
                          <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => updateFoodQuantity(item.id, false)}
                          >
                            <Text style={styles.qtyBtnText}>-</Text>
                          </TouchableOpacity>
                          
                          <Text style={styles.qtyText}>{item.quantity}</Text>
                          
                          <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => updateFoodQuantity(item.id, true)}
                          >
                            <Text style={styles.qtyBtnText}>+</Text>
                          </TouchableOpacity>
                        </View>
                      </View>

                      <TouchableOpacity 
                        style={styles.addToCartBtn}
                        onPress={() => updateFoodQuantity(item.id, true)}
                      >
                        <Text style={styles.addToCartText}>ADD TO CART</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          )}

          {/* ORDER SUMMARY */}
          {getTotalItems() > 0 && (
            <View style={styles.orderSummary}>
              <Text style={styles.summaryTitle}>Order Summary</Text>
              {getSelectedFoodItems().map(item => (
                <View key={item.id} style={styles.summaryItem}>
                  <Text style={styles.summaryItemName}>
                    {item.name} x{item.quantity}
                  </Text>
                  <Text style={styles.summaryItemPrice}>
                    ₱{(Number(item.price) * item.quantity).toFixed(2)}
                  </Text>
                </View>
              ))}
              <View style={styles.summaryTotal}>
                <Text style={styles.summaryTotalText}>Food Total:</Text>
                <Text style={styles.summaryTotalPrice}>₱{calculateFoodTotal().toFixed(2)}</Text>
              </View>
            </View>
          )}

          {/* ACTION BUTTONS */}
          <View style={styles.foodActions}>
            <TouchableOpacity 
              style={styles.payBtn}
              onPress={handleProceedToPayment}
            >
              <Text style={styles.payText}>
                Proceed To Pay • ₱{calculateTotalPrice().toFixed(2)}
              </Text>
              {getTotalItems() > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{getTotalItems()}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.ticketOnlyBtn}
              onPress={handleTicketOnly}
            >
              <Text style={styles.ticketOnlyText}>
                Proceed with Ticket Only (₱{(selectedSeatsCount * ticketPrice).toFixed(2)})
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

/* ===========================
   STYLES
=========================== */
const styles = StyleSheet.create({
  foodOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)" },
  foodContainer: { position: "absolute", bottom: 0, width: "100%", height: "90%", backgroundColor: "#FFF1B0", borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  
  foodHeader: { height: 100, borderTopLeftRadius: 30, borderTopRightRadius: 30, justifyContent: "center", paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center' },
  backButton: { position: 'absolute', left: 20, zIndex: 10 },
  backArrow: { fontSize: 32, color: "#000", backgroundColor: "#fff", width: 40, textAlign: "center", borderRadius: 20 },
  headerContent: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  headerSubtitle: { fontSize: 12, color: '#FFD966', marginTop: 4 },

  // IMPROVED FOOD SECTION HEADER STYLES
  foodSectionHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: '#FFF1B0',
    borderBottomWidth: 2,
    borderBottomColor: '#8B0000',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  foodHeaderTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  foodHeaderIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#8B0000',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#FFD966',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  foodHeaderIcon: {
    fontSize: 24,
  },
  foodHeaderTitleContainer: {
    flex: 1,
  },
  foodSectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#8B0000',
    letterSpacing: 1,
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    textAlign: 'center',
  },
  foodSectionSubtitle: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    lineHeight: 18,
    marginBottom: 12,
    paddingHorizontal: 5,
    textAlign: 'center',
  },

  // Category Styles
  categorySection: { backgroundColor: "#FFECA8", paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#E0C878' },
  categoryScroll: { paddingHorizontal: 15, gap: 10 },
  categoryChip: { 
    backgroundColor: '#FFF', 
    paddingHorizontal: 20, 
    paddingVertical: 8, 
    borderRadius: 25, 
    marginRight: 10, 
    borderWidth: 1, 
    borderColor: '#E0C878',
    minWidth: 80,
    alignItems: 'center',
  },
  selectedCategoryChip: { backgroundColor: '#8B0000', borderColor: '#8B0000' },
  categoryChipText: { fontSize: 14, color: '#333', fontWeight: '500' },
  selectedCategoryChipText: { color: '#fff' },
  categoryLoadingContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#FFECA8',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  categoryLoadingText: {
    color: '#8B0000',
    fontSize: 14,
  },

  // Food Items
  foodScroll: { flex: 1 },
  foodGrid: { padding: 15 },
  foodRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  foodCard: { 
    width: '48%', 
    backgroundColor: '#FFF5D0', 
    borderRadius: 15, 
    padding: 12, 
    marginBottom: 15, 
    borderWidth: 1, 
    borderColor: '#E0C878' 
  },
  foodContent: {
    flex: 1,
  },
  foodImage: {
    width: '100%',
    height: 100,
    borderRadius: 10,
    marginBottom: 10,
  },
  foodName: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#333', 
    marginBottom: 8,
  },
  foodDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  foodPrice: { 
    fontSize: 14, 
    color: '#8B0000', 
    fontWeight: 'bold', 
  },
  qtyRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center',
  },
  qtyBtn: { 
    width: 28, 
    height: 28, 
    backgroundColor: "#b20e0ed6", 
    borderRadius: 14, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  qtyBtnText: { 
    color: "#fff", 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  qtyText: { 
    fontSize: 14, 
    fontWeight: 'bold', 
    marginHorizontal: 8, 
    color: '#333',
    minWidth: 20,
    textAlign: 'center',
  },
  addToCartBtn: { 
    backgroundColor: "#B00000", 
    paddingVertical: 8, 
    borderRadius: 20, 
    alignItems: 'center' 
  },
  addToCartText: { 
    color: "#fff", 
    fontSize: 11, 
    fontWeight: 'bold' 
  },

  // Loading and Error
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    color: '#8B0000',
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  errorText: {
    color: '#F44336',
    fontSize: 14,
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: '#8B0000',
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  // Order Summary
  orderSummary: { 
    backgroundColor: '#FFF5D0', 
    margin: 15, 
    padding: 15, 
    borderRadius: 15, 
    borderWidth: 1, 
    borderColor: '#E0C878' 
  },
  summaryTitle: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#8B0000', 
    marginBottom: 10 
  },
  summaryItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 5 
  },
  summaryItemName: { 
    fontSize: 13, 
    color: '#333' 
  },
  summaryItemPrice: { 
    fontSize: 13, 
    fontWeight: '600', 
    color: '#8B0000'
  },
  summaryTotal: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginTop: 10, 
    paddingTop: 10, 
    borderTopWidth: 1, 
    borderTopColor: '#E0C878' 
  },
  summaryTotalText: { 
    fontSize: 14, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  summaryTotalPrice: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#8B0000' 
  },

  // Food Actions
  foodActions: { 
    padding: 15, 
    backgroundColor: '#FFF1B0', 
    borderTopWidth: 1, 
    borderTopColor: '#E0C878' 
  },
  payBtn: { 
    backgroundColor: "#8B0000", 
    padding: 15, 
    borderRadius: 25, 
    alignItems: 'center', 
    marginBottom: 10, 
    flexDirection: 'row', 
    justifyContent: 'center' 
  },
  payText: { 
    fontWeight: "bold", 
    color: '#fff', 
    fontSize: 16 
  },
  cartBadge: { 
    position: 'absolute', 
    right: 20, 
    backgroundColor: '#FFF1B0', 
    width: 24, 
    height: 24, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  cartBadgeText: { 
    color: '#8B0000', 
    fontSize: 12, 
    fontWeight: 'bold' 
  },
  ticketOnlyBtn: { 
    backgroundColor: "#E0E0E0", 
    padding: 15, 
    borderRadius: 25, 
    alignItems: "center" 
  },
  ticketOnlyText: { 
    fontWeight: "500", 
    color: '#333' 
  },
});