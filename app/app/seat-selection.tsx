import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter, useLocalSearchParams } from "expo-router";

// Import the separated component
import FoodBeveragesModal from "../components/FoodBeveragesModal";

const { width } = Dimensions.get("window");

/* ===========================
   CONSTANTS & CONFIGURATION
=========================== */
const ROWS = 8;
const LEFT_COLS = 3;
const MIDDLE_COLS = 4;
const RIGHT_COLS = 4;
const SEAT_SIZE = Math.min(width * 0.05, 32);
const SEAT_MARGIN = 2;
const AISLE_WIDTH = 12;
const MAX_SEATS_PER_BOOKING = 8;
const TICKET_PRICE = 350;
const API_BASE_URL = "http://192.168.68.106:3000";

/* ===========================
   TYPES
=========================== */
type AlertType = {
  visible: boolean;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
};

type SeatStatus = 'available' | 'selected' | 'sold';

export type FoodItem = {
  id: number;
  name: string;
  price: number | string;
  category_id: number;
  category_name: string;
  description?: string;
  image_path?: string | null;
  quantity: number;
};

/* ===========================
   MAIN COMPONENT
=========================== */
export default function SeatSelection() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [numberOfSeats, setNumberOfSeats] = useState<number>(0);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [alert, setAlert] = useState<AlertType>({
    visible: false,
    title: '',
    message: '',
    type: 'info',
  });

  // Get movie details from params
  const movieTitle = params.movieTitle as string || "Movie Title Here";
  const date = params.date as string || "TODAY, FEB 17";
  const time = params.time as string || "4:45 PM";
  const cinema = params.cinema as string || "Cinema 1";

  // Mock sold seats
  const [soldSeats] = useState<string[]>([
    '0-2', '0-3', '1-4', '1-5', '2-6', '2-7', '3-8', '3-9', '4-0', '4-1'
  ]);

  /* ===========================
     UTILITY FUNCTIONS
  =========================== */
  const getSeatStatus = (row: number, col: number): SeatStatus => {
    const seatId = `${row}-${col}`;
    if (soldSeats.includes(seatId)) return 'sold';
    if (selectedSeats.includes(seatId)) return 'selected';
    return 'available';
  };

  const getSeatNumber = (row: number, col: number): string => {
    const rowLetter = String.fromCharCode(65 + row);
    const colNumber = col + 1;
    return `${rowLetter}${colNumber}`;
  };

  const formatSchedule = (): string => {
    return `${date} • ${time} • ${cinema}`;
  };

  const calculateTotalPrice = (): number => {
    const ticketTotal = selectedSeats.length * TICKET_PRICE;
    const foodTotal = foodItems.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);
    return ticketTotal + foodTotal;
  };

  const calculateFoodTotal = (): number => {
    return foodItems.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);
  };

  /* ===========================
     ALERT FUNCTIONS
  =========================== */
  const showAlert = (
    title: string, 
    message: string, 
    type: 'info' | 'warning' | 'success' | 'error' = 'info',
    options?: {
      onConfirm?: () => void;
      onCancel?: () => void;
      confirmText?: string;
      cancelText?: string;
      showCancel?: boolean;
    }
  ) => {
    setAlert({
      visible: true,
      title,
      message,
      type,
      ...options,
    });
  };

  const hideAlert = () => {
    setAlert(prev => ({ ...prev, visible: false }));
  };

  /* ===========================
     SEAT SELECTION LOGIC
  =========================== */
  const toggleSeat = (row: number, col: number) => {
    const seatId = `${row}-${col}`;
    const status = getSeatStatus(row, col);
    
    if (status === 'sold') {
      showAlert("Seat Unavailable", "This seat is already sold.", 'warning');
      return;
    }
    
    if (status === 'selected') {
      setSelectedSeats((prev) => prev.filter((s) => s !== seatId));
      return;
    }
    
    if (numberOfSeats === 0) {
      showAlert("Select Number of Seats", "Please select the number of seats first.", 'warning');
      return;
    }
    
    if (selectedSeats.length >= numberOfSeats) {
      showAlert("Maximum Seats Reached", `You can only select ${numberOfSeats} seats.`, 'error');
      return;
    }
    
    setSelectedSeats((prev) => [...prev, seatId]);
  };

  const updateNumberOfSeats = (increment: boolean) => {
    const newValue = increment ? numberOfSeats + 1 : numberOfSeats - 1;
    
    if (newValue < 0) return;
    
    if (newValue > MAX_SEATS_PER_BOOKING) {
      showAlert("Maximum Seats", `You can only book up to ${MAX_SEATS_PER_BOOKING} seats.`, 'warning');
      return;
    }
    
    if (!increment && newValue < selectedSeats.length) {
      showAlert("Deselect Seats", `Please deselect ${selectedSeats.length - newValue} seats first.`, 'error');
      return;
    }
    
    setNumberOfSeats(newValue);
  };

  const resetSelection = () => {
    setSelectedSeats([]);
    setNumberOfSeats(0);
  };

  /* ===========================
     FOOD MODAL HANDLERS
  =========================== */
  const handleFoodModalClose = () => {
    setShowFoodModal(false);
  };

  const handleProceedToFood = () => {
    if (selectedSeats.length === 0) {
      showAlert("No Seats Selected", "Please select your seats first.", 'warning');
      return;
    }
    
    if (selectedSeats.length !== numberOfSeats) {
      showAlert("Incomplete Selection", `Please select ${numberOfSeats - selectedSeats.length} more seats.`, 'error');
      return;
    }
    
    // Open food modal
    setShowFoodModal(true);
  };

  const handleProceedToPayment = (selectedFoods: FoodItem[]) => {
    const selectedFoodsWithQuantity = selectedFoods.filter(item => item.quantity > 0);
    
    // Update food items state
    setFoodItems(selectedFoodsWithQuantity);
    
    // Close modal
    setShowFoodModal(false);
    
    // Navigate to payment
    router.push({
      pathname: "/app/payment",
      params: {
        movieTitle,
        date,
        time,
        cinema,
        selectedSeats: JSON.stringify(selectedSeats),
        seatNumbers: selectedSeats.map(seat => {
          const [row, col] = seat.split('-');
          return getSeatNumber(parseInt(row), parseInt(col));
        }).join(', '),
        numberOfSeats: selectedSeats.length.toString(),
        ticketPrice: (selectedSeats.length * TICKET_PRICE).toString(),
        foodItems: JSON.stringify(selectedFoodsWithQuantity.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          category: item.category_name
        }))),
        foodTotal: selectedFoodsWithQuantity.reduce((sum, item) => 
          sum + (Number(item.price) * item.quantity), 0).toString(),
        totalPrice: (selectedSeats.length * TICKET_PRICE + 
          selectedFoodsWithQuantity.reduce((sum, item) => 
            sum + (Number(item.price) * item.quantity), 0)).toString(),
      }
    });
  };

  const handleTicketOnly = () => {
    // Close modal
    setShowFoodModal(false);
    
    // Navigate to payment
    router.push({
      pathname: "/app/payment",
      params: {
        movieTitle,
        date,
        time,
        cinema,
        selectedSeats: JSON.stringify(selectedSeats),
        seatNumbers: selectedSeats.map(seat => {
          const [row, col] = seat.split('-');
          return getSeatNumber(parseInt(row), parseInt(col));
        }).join(', '),
        numberOfSeats: selectedSeats.length.toString(),
        ticketPrice: (selectedSeats.length * TICKET_PRICE).toString(),
        foodItems: JSON.stringify([]),
        foodTotal: "0",
        totalPrice: (selectedSeats.length * TICKET_PRICE).toString(),
      }
    });
  };

  /* ===========================
     RENDER FUNCTIONS
  =========================== */
  const renderSeatRow = (row: number) => {
    const renderSeat = (col: number) => {
      const seatId = `${row}-${col}`;
      const status = getSeatStatus(row, col);
      
      return (
        <TouchableOpacity
          key={seatId}
          style={[
            styles.seat,
            status === 'selected' && styles.seatSelected,
            status === 'sold' && styles.seatSold,
            numberOfSeats === 0 && status === 'available' && styles.seatDisabled,
          ]}
          onPress={() => toggleSeat(row, col)}
          disabled={status === 'sold'}
          activeOpacity={status === 'sold' ? 1 : 0.7}
        >
          {status === 'sold' && (
            <View style={styles.overlay}>
              <Text style={styles.soldXText}>✗</Text>
            </View>
          )}
          {status === 'selected' && (
            <View style={styles.overlay}>
              <Text style={styles.selectedCheckText}>✓</Text>
            </View>
          )}
        </TouchableOpacity>
      );
    };

    return (
      <View key={row} style={styles.seatRow}>
        <Text style={styles.rowLabel}>{String.fromCharCode(65 + row)}</Text>
        <View style={styles.leftSection}>
          {Array.from({ length: LEFT_COLS }).map((_, col) => renderSeat(col))}
        </View>
        <View style={styles.aisle} />
        <View style={styles.middleSection}>
          {Array.from({ length: MIDDLE_COLS }).map((_, col) => 
            renderSeat(LEFT_COLS + col)
          )}
        </View>
        <View style={styles.aisle} />
        <View style={styles.rightSection}>
          {Array.from({ length: RIGHT_COLS }).map((_, col) => 
            renderSeat(LEFT_COLS + MIDDLE_COLS + col)
          )}
        </View>
      </View>
    );
  };

  const renderColumnNumbers = () => (
    <View style={styles.columnNumbersContainer}>
      <View style={styles.rowLabelSpace} />
      <View style={styles.leftSectionNumbers}>
        {Array.from({ length: LEFT_COLS }).map((_, col) => (
          <Text key={`left-num-${col}`} style={styles.columnNumber}>{col + 1}</Text>
        ))}
      </View>
      <View style={styles.aisle} />
      <View style={styles.middleSectionNumbers}>
        {Array.from({ length: MIDDLE_COLS }).map((_, col) => (
          <Text key={`middle-num-${col}`} style={styles.columnNumber}>{LEFT_COLS + col + 1}</Text>
        ))}
      </View>
      <View style={styles.aisle} />
      <View style={styles.rightSectionNumbers}>
        {Array.from({ length: RIGHT_COLS }).map((_, col) => (
          <Text key={`right-num-${col}`} style={styles.columnNumber}>{LEFT_COLS + MIDDLE_COLS + col + 1}</Text>
        ))}
      </View>
    </View>
  );

  /* ===========================
     MAIN RENDER
  =========================== */
  return (
    <LinearGradient colors={["#8B0000", "#1A0000"]} style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Custom Alert Modal */}
      <CustomAlert alert={alert} onHide={hideAlert} />

      {/* Food & Beverages Modal */}
      <FoodBeveragesModal
        visible={showFoodModal}
        onClose={handleFoodModalClose}
        onProceedToPayment={handleProceedToPayment}
        onTicketOnly={handleTicketOnly}
        apiBaseUrl={API_BASE_URL}
        selectedSeatsCount={selectedSeats.length}
        ticketPrice={TICKET_PRICE}
      />

      {/* Back Button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backText}>‹</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Seat Map */}
        <View style={styles.seatWrapper}>
          <View style={styles.seatGridContainer}>
            <View style={styles.seatsMainContainer}>
              {Array.from({ length: ROWS }).map((_, row) => renderSeatRow(row))}
            </View>
          </View>

          {renderColumnNumbers()}

          <View style={styles.screen}>
            <View style={styles.screenCurve} />
            <Text style={styles.screenText}>SCREEN</Text>
          </View>

          <Legend />
        </View>

        {/* Number of Seats Selector */}
        <SeatSelector 
          numberOfSeats={numberOfSeats}
          onIncrement={() => updateNumberOfSeats(true)}
          onDecrement={() => updateNumberOfSeats(false)}
        />

        {/* Info Section */}
        <InfoSection
          movieTitle={movieTitle}
          schedule={formatSchedule()}
          selectedSeats={selectedSeats}
          numberOfSeats={numberOfSeats}
          getSeatNumber={getSeatNumber}
          ticketPrice={selectedSeats.length * TICKET_PRICE}
          foodTotal={calculateFoodTotal()}
          totalPrice={calculateTotalPrice()}
        />

        {/* Action Buttons */}
        <ActionButtons
          onCancel={() => {
            resetSelection();
            router.back();
          }}
          onProceed={handleProceedToFood}
          canProceed={selectedSeats.length > 0 && selectedSeats.length === numberOfSeats}
        />
      </ScrollView>
    </LinearGradient>
  );
}

/* ===========================
   CUSTOM ALERT COMPONENT
=========================== */
function CustomAlert({ alert, onHide }: { alert: AlertType; onHide: () => void }) {
  const getAlertColors = () => {
    switch(alert.type) {
      case 'success': return { primary: '#4CAF50', border: '#4CAF50' };
      case 'error': return { primary: '#F44336', border: '#F44336' };
      case 'warning': return { primary: '#FF9800', border: '#FF9800' };
      case 'info': default: return { primary: '#2196F3', border: '#2196F3' };
    }
  };

  const colors = getAlertColors();

  return (
    <Modal transparent visible={alert.visible} animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { borderColor: colors.border }]}>
          <View style={[styles.modalIconContainer, { backgroundColor: colors.primary }]}>
            <Text style={styles.modalIcon}>
              {alert.type === 'success' && '✓'}
              {alert.type === 'error' && '✗'}
              {alert.type === 'warning' && '⚠'}
              {alert.type === 'info' && 'ℹ'}
            </Text>
          </View>
          <Text style={styles.modalTitle}>{alert.title}</Text>
          <Text style={styles.modalMessage}>{alert.message}</Text>
          <View style={styles.modalButtons}>
            {alert.showCancel && (
              <TouchableOpacity 
                style={styles.modalCancelButton} 
                onPress={() => { alert.onCancel?.(); onHide(); }}
              >
                <Text style={styles.modalCancelText}>{alert.cancelText || 'Cancel'}</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity 
              style={[styles.modalConfirmButton, { backgroundColor: colors.primary }]}
              onPress={() => { alert.onConfirm?.(); if (!alert.showCancel) onHide(); }}
            >
              <Text style={styles.modalConfirmText}>{alert.confirmText || 'OK'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/* ===========================
   LEGEND COMPONENT
=========================== */
function Legend() {
  return (
    <View style={styles.legend}>
      <View style={styles.legendItem}>
        <View style={[styles.legendBox, styles.legendAvailable]} />
        <Text style={styles.legendText}>Available</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.legendBox, styles.legendSelected]} />
        <Text style={styles.legendText}>Selected ✓</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.legendBox, styles.legendSold]} />
        <Text style={styles.legendText}>Sold ✗</Text>
      </View>
    </View>
  );
}

/* ===========================
   SEAT SELECTOR COMPONENT
=========================== */
function SeatSelector({ numberOfSeats, onIncrement, onDecrement }: { 
  numberOfSeats: number; 
  onIncrement: () => void; 
  onDecrement: () => void; 
}) {
  return (
    <View style={styles.seatSelectorSection}>
      <Text style={styles.seatSelectorLabel}>Number of Seats:</Text>
      <View style={styles.seatSelectorContainer}>
        <TouchableOpacity style={styles.seatSelectorBtn} onPress={onDecrement}>
          <Text style={styles.seatSelectorBtnText}>-</Text>
        </TouchableOpacity>
        <View style={styles.seatSelectorValue}>
          <Text style={styles.seatSelectorValueText}>{numberOfSeats}</Text>
        </View>
        <TouchableOpacity style={styles.seatSelectorBtn} onPress={onIncrement}>
          <Text style={styles.seatSelectorBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ===========================
   INFO SECTION COMPONENT
=========================== */
function InfoSection({ 
  movieTitle, schedule, selectedSeats, numberOfSeats, getSeatNumber,
  ticketPrice, foodTotal, totalPrice 
}: { 
  movieTitle: string; 
  schedule: string; 
  selectedSeats: string[]; 
  numberOfSeats: number; 
  getSeatNumber: (row: number, col: number) => string;
  ticketPrice: number;
  foodTotal: number;
  totalPrice: number;
}) {
  const getSelectionStatus = () => {
    if (numberOfSeats === 0) return null;
    if (selectedSeats.length === 0) return `Select ${numberOfSeats} seat${numberOfSeats > 1 ? 's' : ''}`;
    if (selectedSeats.length < numberOfSeats) 
      return `Select ${numberOfSeats - selectedSeats.length} more seat${(numberOfSeats - selectedSeats.length) > 1 ? 's' : ''}`;
    if (selectedSeats.length === numberOfSeats) return "✓ Selection complete";
    return "⚠ Too many seats selected";
  };

  const status = getSelectionStatus();
  const statusType = selectedSeats.length === numberOfSeats ? 'complete' : 
                     selectedSeats.length < numberOfSeats ? 'incomplete' : 'exceed';

  return (
    <View style={styles.infoSection}>
      <InfoBox label="SCHEDULE" value={schedule} />
      <InfoBox label="MOVIE" value={movieTitle} />
      
      <View style={styles.row}>
        <InfoBox label="PRICE/TICKET" value={`₱${TICKET_PRICE}`} small />
        <InfoBox label="SEATS" value={`${selectedSeats.length} / ${numberOfSeats}`} small />
      </View>

      {numberOfSeats > 0 && (
        <View style={[
          styles.statusContainer,
          statusType === 'complete' && styles.statusComplete,
          statusType === 'incomplete' && styles.statusIncomplete,
          statusType === 'exceed' && styles.statusExceed
        ]}>
          <Text style={styles.statusText}>{status}</Text>
        </View>
      )}

      {selectedSeats.length > 0 && (
        <View style={styles.selectedSeatsContainer}>
          <Text style={styles.selectedSeatsLabel}>Selected Seats:</Text>
          <View style={styles.selectedSeatsList}>
            {selectedSeats.map((seat) => {
              const [row, col] = seat.split('-');
              return (
                <View key={seat} style={styles.selectedSeatTag}>
                  <Text style={styles.selectedSeatTagText}>
                    {getSeatNumber(parseInt(row), parseInt(col))}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      <View style={styles.priceBreakdown}>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Tickets ({selectedSeats.length}):</Text>
          <Text style={styles.priceValue}>₱{ticketPrice.toFixed(2)}</Text>
        </View>
        {foodTotal > 0 && (
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Food & Drinks:</Text>
            <Text style={styles.priceValue}>₱{foodTotal.toFixed(2)}</Text>
          </View>
        )}
        <View style={styles.totalPriceRow}>
          <Text style={styles.totalPriceLabel}>Total:</Text>
          <Text style={styles.totalPriceValue}>₱{totalPrice.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
}

/* ===========================
   INFO BOX COMPONENT
=========================== */
function InfoBox({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <View style={[styles.infoBox, small && styles.infoBoxSmall]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

/* ===========================
   ACTION BUTTONS COMPONENT
=========================== */
function ActionButtons({ onCancel, onProceed, canProceed }: { 
  onCancel: () => void; 
  onProceed: () => void; 
  canProceed: boolean; 
}) {
  return (
    <View style={styles.actions}>
      <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
        <Text style={styles.cancelText}>CANCEL</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.proceedBtn, !canProceed && styles.proceedBtnDisabled]}
        disabled={!canProceed}
        onPress={onProceed}
      >
        <Text style={styles.proceedText}>ADD FOOD & DRINKS</Text>
      </TouchableOpacity>
    </View>
  );
}

/* ===========================
   STYLES
=========================== */
const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  
  // Back Button
  backBtn: { position: "absolute", top: 40, left: 20, zIndex: 10 },
  backText: { fontSize: 30, color: "#000", backgroundColor: "#fff", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 2, overflow: "hidden" },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { 
    width: width * 0.85, 
    backgroundColor: '#FFF1B0', 
    borderRadius: 20, 
    padding: 25, 
    alignItems: 'center', 
    borderWidth: 2,
  },
  modalIconContainer: { 
    width: 60, 
    height: 60, 
    borderRadius: 30, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 15,
  },
  modalIcon: { fontSize: 30, color: '#fff', fontWeight: 'bold' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#8B0000', marginBottom: 10, textAlign: 'center' },
  modalMessage: { fontSize: 14, color: '#333', textAlign: 'center', marginBottom: 20, lineHeight: 20 },
  modalButtons: { flexDirection: 'row', gap: 10 },
  modalConfirmButton: { 
    paddingHorizontal: 25, 
    paddingVertical: 12, 
    borderRadius: 25, 
    minWidth: 100, 
    alignItems: 'center',
  },
  modalConfirmText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  modalCancelButton: { 
    paddingHorizontal: 25, 
    paddingVertical: 12, 
    borderRadius: 25, 
    minWidth: 100, 
    alignItems: 'center', 
    backgroundColor: '#666' 
  },
  modalCancelText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },

  // Seat Map Styles
  seatWrapper: { marginTop: 80, marginHorizontal: 15, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 20, padding: 15, alignItems: "center" },
  seatGridContainer: { width: "100%", alignItems: "center" },
  seatsMainContainer: { width: "100%", alignItems: "center" },
  
  seatRow: { flexDirection: "row", alignItems: "center", marginBottom: SEAT_MARGIN * 2, justifyContent: "center", width: "100%" },
  rowLabel: { color: "#fff", fontSize: 12, fontWeight: "bold", width: 20, textAlign: "center", marginRight: 5 },
  leftSection: { flexDirection: "row", gap: SEAT_MARGIN },
  middleSection: { flexDirection: "row", gap: SEAT_MARGIN },
  rightSection: { flexDirection: "row", gap: SEAT_MARGIN },
  aisle: { width: AISLE_WIDTH },

  seat: { 
    width: SEAT_SIZE, 
    height: SEAT_SIZE, 
    borderRadius: 6, 
    backgroundColor: "#DDD", 
    borderWidth: 1, 
    borderColor: "rgba(0,0,0,0.1)",
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  seatSelected: { 
    backgroundColor: "#FFD966", 
    borderWidth: 2, 
    borderColor: "#fff", 
    transform: [{ scale: 1.05 }],
    shadowColor: "#FFD966",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 5,
  },
  seatSold: { backgroundColor: "#333", opacity: 0.8 },
  seatDisabled: { opacity: 0.5 },

  // Overlay for icons
  overlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Selected seat checkmark
  selectedCheckText: {
    color: '#228B22',
    fontSize: SEAT_SIZE * 0.8,
    fontWeight: 'bold',
    textShadowColor: 'rgba(255,255,255,0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 2,
  },

  // Sold seat X mark
  soldXText: {
    color: '#FF4444',
    fontSize: SEAT_SIZE * 0.8,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },

  columnNumbersContainer: { flexDirection: "row", marginTop: 5, width: "100%", justifyContent: "center" },
  rowLabelSpace: { width: 25 },
  leftSectionNumbers: { flexDirection: "row", gap: SEAT_MARGIN },
  middleSectionNumbers: { flexDirection: "row", gap: SEAT_MARGIN },
  rightSectionNumbers: { flexDirection: "row", gap: SEAT_MARGIN },
  columnNumber: { width: SEAT_SIZE, textAlign: "center", color: "#fff", fontSize: 10, fontWeight: "500" },

  screen: { marginTop: 20, alignItems: "center", width: "100%" },
  screenCurve: { width: "80%", height: 4, backgroundColor: "#DDD", borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  screenText: { color: "#fff", fontSize: 12, fontWeight: "bold", marginTop: 4 },

  legend: { flexDirection: "row", justifyContent: "center", marginTop: 15, gap: 20, width: "100%" },
  legendItem: { flexDirection: "row", alignItems: "center" },
  legendBox: { width: 16, height: 16, borderRadius: 4, marginRight: 6 },
  legendAvailable: { backgroundColor: "#DDD" },
  legendSelected: { backgroundColor: "#FFD966", borderWidth: 2, borderColor: "#fff" },
  legendSold: { backgroundColor: "#333" },
  legendText: { fontSize: 11, color: "#fff" },

  // Seat Selector
  seatSelectorSection: { marginTop: 20, marginHorizontal: 15, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  seatSelectorLabel: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  seatSelectorContainer: { flexDirection: "row", alignItems: "center", gap: 15 },
  seatSelectorBtn: { backgroundColor: "#C00000", width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  seatSelectorBtnText: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  seatSelectorValue: { minWidth: 40, alignItems: "center" },
  seatSelectorValueText: { color: "#fff", fontSize: 20, fontWeight: "bold" },

  // Status
  statusContainer: { padding: 10, borderRadius: 8, marginBottom: 10 },
  statusComplete: { backgroundColor: "rgba(76, 175, 80, 0.3)" },
  statusIncomplete: { backgroundColor: "rgba(255, 152, 0, 0.3)" },
  statusExceed: { backgroundColor: "rgba(244, 67, 54, 0.3)" },
  statusText: { color: "#fff", fontSize: 14, fontWeight: "500", textAlign: "center" },

  // Info Section
  infoSection: { marginTop: 20, marginHorizontal: 15 },
  infoBox: { borderWidth: 1, borderColor: "rgba(255,255,255,0.3)", padding: 12, marginBottom: 10, borderRadius: 8, backgroundColor: "rgba(0,0,0,0.2)" },
  infoBoxSmall: { flex: 1 },
  infoLabel: { color: "#FFD966", fontSize: 11, fontWeight: "600" },
  infoValue: { color: "#fff", fontWeight: "bold", marginTop: 4, fontSize: 14 },
  row: { flexDirection: "row", gap: 10 },

  selectedSeatsContainer: { marginTop: 10 },
  selectedSeatsLabel: { color: "#fff", fontSize: 14, fontWeight: "bold", marginBottom: 8 },
  selectedSeatsList: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  selectedSeatTag: { backgroundColor: "#FFD966", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  selectedSeatTagText: { color: "#000", fontSize: 12, fontWeight: "bold" },

  priceBreakdown: { marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.2)" },
  priceRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 5 },
  priceLabel: { color: "#FFD966", fontSize: 14 },
  priceValue: { color: "#fff", fontSize: 14, fontWeight: "500" },
  totalPriceRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.2)" },
  totalPriceLabel: { color: "#FFD966", fontSize: 16, fontWeight: "bold" },
  totalPriceValue: { color: "#fff", fontSize: 18, fontWeight: "bold" },

  // Actions
  actions: { flexDirection: "row", justifyContent: "flex-end", marginHorizontal: 15, marginTop: 20, gap: 10 },
  cancelBtn: { backgroundColor: "#555", paddingHorizontal: 25, paddingVertical: 12, borderRadius: 25 },
  cancelText: { color: "#fff", fontWeight: "bold" },
  proceedBtn: { backgroundColor: "#C00000", paddingHorizontal: 25, paddingVertical: 12, borderRadius: 25 },
  proceedBtnDisabled: { backgroundColor: "#666", opacity: 0.5 },
  proceedText: { color: "#FFD966", fontWeight: "bold" },
});