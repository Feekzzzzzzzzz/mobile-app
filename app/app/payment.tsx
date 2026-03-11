import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter, useLocalSearchParams } from "expo-router";

const { width } = Dimensions.get("window");

/* ===========================
   TYPES
=========================== */
type PaymentMethod = 'gcash' | 'maya' | 'card';

type FoodItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

/* ===========================
   MAIN COMPONENT
=========================== */
export default function PaymentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Get data from previous screen
  const movieTitle = params.movieTitle as string || "Movie Title";
  const date = params.date as string || "TODAY, FEB 17";
  const time = params.time as string || "4:45 PM";
  const cinema = params.cinema as string || "Cinema 1";
  const seatNumbers = params.seatNumbers as string || "A1, A2";
  const numberOfSeats = parseInt(params.numberOfSeats as string) || 2;
  const ticketPrice = parseInt(params.ticketPrice as string) || 700;
  const foodTotal = parseInt(params.foodTotal as string) || 0;
  const totalPrice = parseInt(params.totalPrice as string) || 700;
  
  // Parse food items if any
  const foodItems: FoodItem[] = params.foodItems ? JSON.parse(params.foodItems as string) : [];
  
  // State for selected payment method
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('gcash');
  const [isProcessing, setIsProcessing] = useState(false);

  /* ===========================
     HANDLE PAYMENT
  =========================== */
  const handlePayment = () => {
    if (!selectedMethod) {
      Alert.alert("Error", "Please select a payment method");
      return;
    }

    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      
      // Show success message
      Alert.alert(
        "Payment Successful!",
        "Your booking has been confirmed. Check your email for the e-ticket.",
        [
          {
            text: "OK",
            onPress: () => {
              // Navigate to home or booking confirmation
              router.push({
                pathname: "/booking-confirmation",
                params: {
                  movieTitle,
                  date,
                  time,
                  cinema,
                  seatNumbers,
                  totalPrice: totalPrice.toString(),
                  paymentMethod: selectedMethod,
                }
              });
            }
          }
        ]
      );
    }, 2000);
  };

  /* ===========================
     RENDER TICKET CONTAINER (EMPTY INSIDE)
  =========================== */
  const renderTicket = () => (
    <View style={styles.ticketContainer}>
      {/* Ticket Header - Kept for design */}
      <LinearGradient 
        colors={["#8B0000", "#5d0202"]} 
        style={styles.ticketHeader}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.ticketHeaderText}>E-TICKET</Text>
        <View style={styles.ticketHeaderDot} />
      </LinearGradient>

      {/* Empty Ticket Content - All details removed */}
      <View style={styles.ticketContent}>
        {/* This space is intentionally left empty */}
        <View style={styles.emptyTicket} />
      </View>
    </View>
  );

  /* ===========================
     RENDER BOOKING SUMMARY
  =========================== */
  const renderBookingSummary = () => (
    <View style={styles.summaryContainer}>
      <Text style={styles.sectionTitle}>BOOKING SUMMARY</Text>
      
      <View style={styles.summaryItem}>
        <Text style={styles.summaryItemLabel}>Movie</Text>
        <Text style={styles.summaryItemValue}>{movieTitle}</Text>
      </View>
      
      <View style={styles.summaryItem}>
        <Text style={styles.summaryItemLabel}>Date & Time</Text>
        <Text style={styles.summaryItemValue}>{date} • {time}</Text>
      </View>
      
      <View style={styles.summaryItem}>
        <Text style={styles.summaryItemLabel}>Cinema</Text>
        <Text style={styles.summaryItemValue}>{cinema}</Text>
      </View>
      
      <View style={styles.summaryItem}>
        <Text style={styles.summaryItemLabel}>Seats</Text>
        <Text style={styles.summaryItemValue}>{seatNumbers}</Text>
      </View>
      
      <View style={styles.summaryDivider} />
      
      <View style={styles.summaryItem}>
        <Text style={styles.summaryItemLabel}>Tickets ({numberOfSeats})</Text>
        <Text style={styles.summaryItemValue}>₱{ticketPrice.toLocaleString()}</Text>
      </View>
      
      {foodItems.map((item, index) => (
        <View key={index} style={styles.summaryItem}>
          <Text style={styles.summaryItemLabel}>
            {item.name} x{item.quantity}
          </Text>
          <Text style={styles.summaryItemValue}>
            ₱{(item.price * item.quantity).toLocaleString()}
          </Text>
        </View>
      ))}
      
      {foodTotal > 0 && (
        <View style={styles.summaryItem}>
          <Text style={styles.summaryItemLabel}>Food Total</Text>
          <Text style={styles.summaryItemValue}>₱{foodTotal.toLocaleString()}</Text>
        </View>
      )}
      
      <View style={styles.summaryDivider} />
      
      <View style={styles.summaryTotal}>
        <Text style={styles.summaryTotalLabel}>TOTAL</Text>
        <Text style={styles.summaryTotalValue}>₱{totalPrice.toLocaleString()}</Text>
      </View>
    </View>
  );

  /* ===========================
     RENDER PAYMENT METHODS
  =========================== */
  const renderPaymentMethods = () => (
    <View style={styles.paymentContainer}>
      <Text style={styles.sectionTitle}>PAYMENT METHOD</Text>
      
      {/* GCash */}
      <TouchableOpacity
        style={[
          styles.paymentMethod,
          selectedMethod === 'gcash' && styles.paymentMethodSelected,
        ]}
        onPress={() => setSelectedMethod('gcash')}
      >
        <View style={styles.paymentMethodLeft}>
          <View style={[styles.paymentRadio, selectedMethod === 'gcash' && styles.paymentRadioSelected]}>
            {selectedMethod === 'gcash' && <View style={styles.paymentRadioInner} />}
          </View>
          <View>
            <Text style={styles.paymentMethodName}>GCash</Text>
            <Text style={styles.paymentMethodDesc}>Pay using GCash app</Text>
          </View>
        </View>
        <View style={styles.paymentLogo}>
          <Text style={styles.paymentLogoText}>GCash</Text>
        </View>
      </TouchableOpacity>
      
      {/* Maya */}
      <TouchableOpacity
        style={[
          styles.paymentMethod,
          selectedMethod === 'maya' && styles.paymentMethodSelected,
        ]}
        onPress={() => setSelectedMethod('maya')}
      >
        <View style={styles.paymentMethodLeft}>
          <View style={[styles.paymentRadio, selectedMethod === 'maya' && styles.paymentRadioSelected]}>
            {selectedMethod === 'maya' && <View style={styles.paymentRadioInner} />}
          </View>
          <View>
            <Text style={styles.paymentMethodName}>Maya</Text>
            <Text style={styles.paymentMethodDesc}>Pay using Maya app</Text>
          </View>
        </View>
        <View style={styles.paymentLogo}>
          <Text style={styles.paymentLogoText}>Maya</Text>
        </View>
      </TouchableOpacity>
      
      {/* Credit/Debit Card */}
      <TouchableOpacity
        style={[
          styles.paymentMethod,
          selectedMethod === 'card' && styles.paymentMethodSelected,
        ]}
        onPress={() => setSelectedMethod('card')}
      >
        <View style={styles.paymentMethodLeft}>
          <View style={[styles.paymentRadio, selectedMethod === 'card' && styles.paymentRadioSelected]}>
            {selectedMethod === 'card' && <View style={styles.paymentRadioInner} />}
          </View>
          <View>
            <Text style={styles.paymentMethodName}>Credit/Debit Card</Text>
            <Text style={styles.paymentMethodDesc}>Pay with Visa, Mastercard, JCB</Text>
          </View>
        </View>
        <View style={styles.paymentLogos}>
          <Text style={styles.paymentLogoText}>💳</Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  /* ===========================
     MAIN RENDER
  =========================== */
  return (
    <LinearGradient colors={["#8B0000", "#1A0000"]} style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Back Button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backText}>‹</Text>
      </TouchableOpacity>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.mainTitle}>COMPLETE PAYMENT</Text>

        {/* Ticket Container (Empty inside) */}
        {renderTicket()}

        {/* Booking Summary (All details here) */}
        {renderBookingSummary()}

        {/* Payment Methods */}
        {renderPaymentMethods()}

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity 
            style={styles.cancelBtn}
            onPress={() => router.back()}
          >
            <Text style={styles.cancelText}>BACK</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.payBtn, isProcessing && styles.payBtnDisabled]}
            onPress={handlePayment}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <Text style={styles.payText}>PROCESSING...</Text>
            ) : (
              <Text style={styles.payText}>PAY ₱{totalPrice.toLocaleString()}</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  scrollContent: {
    paddingBottom: 40,
    paddingTop: 80,
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD966',
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 2,
  },
  
  // Back Button
  backBtn: {
    position: "absolute",
    top: 40,
    left: 20,
    zIndex: 10,
  },
  backText: {
    fontSize: 30,
    color: "#000",
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 2,
    overflow: "hidden",
  },

  // Ticket Container Styles (Kept but empty inside)
  ticketContainer: {
    marginHorizontal: 20,
    marginBottom: 25,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  ticketHeaderText: {
    color: '#FFD966',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  ticketHeaderDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFD966',
  },
  ticketContent: {
    backgroundColor: '#fff',
    padding: 20,
    minHeight: 100, // Keeps the container visible
  },
  emptyTicket: {
    // Empty view to maintain container
  },

  // Booking Summary Styles
  summaryContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 15,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFD966',
    marginBottom: 15,
    letterSpacing: 1,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryItemLabel: {
    fontSize: 14,
    color: '#fff',
    flex: 1,
  },
  summaryItemValue: {
    fontSize: 14,
    color: '#FFD966',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 10,
  },
  summaryTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  summaryTotalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD966',
  },

  // Payment Methods Styles
  paymentContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 15,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  paymentMethod: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  paymentMethodSelected: {
    borderColor: '#FFD966',
    backgroundColor: 'rgba(255,217,102,0.1)',
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  paymentRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#FFD966',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymentRadioSelected: {
    borderColor: '#FFD966',
  },
  paymentRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFD966',
  },
  paymentMethodName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  paymentMethodDesc: {
    fontSize: 11,
    color: '#999',
  },
  paymentLogo: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  paymentLogos: {
    flexDirection: 'row',
    gap: 5,
  },
  paymentLogoText: {
    color: '#FFD966',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // Action Buttons
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 15,
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#555',
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  cancelText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  payBtn: {
    flex: 2,
    backgroundColor: '#8B0000',
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  payBtnDisabled: {
    opacity: 0.5,
  },
  payText: {
    color: '#FFD966',
    fontWeight: 'bold',
    fontSize: 16,
  },
  secureText: {
    textAlign: 'center',
    color: '#FFD966',
    fontSize: 12,
    marginTop: 10,
  },
});