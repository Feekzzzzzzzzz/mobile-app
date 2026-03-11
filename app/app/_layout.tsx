import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen 
        name="tabs" 
        options={{ 
          headerShown: false 
        }} 
      />
      
      <Stack.Screen 
        name="movie-details" 
        options={{ 
          title: "Movie Details",
          headerBackTitle: "Back",
          headerTintColor: "#000",
          presentation: "card", 
          animation: "slide_from_right"
        }} 
      />
      
      <Stack.Screen 
        name="seat-selection" 
        options={{ 
          title: "Select Seats",
          headerBackTitle: "Back",
          presentation: "card",
          animation: "slide_from_bottom" 
        }} 
      />
      
      <Stack.Screen 
        name="payment" 
        options={{ 
          title: "Payment",
          presentation: "modal", 
          animation: "slide_from_bottom",
          headerLeft: () => null,
        }} 
      />
    </Stack>
  );
}