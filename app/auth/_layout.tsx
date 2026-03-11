import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack>
      <Stack.Screen 
        name="login" 
        options={{ 
          title: "Sign In",
          headerShown: true 
        }} 
      />
      
      {/* Add more auth screens here as needed */}
      {/* 
      <Stack.Screen 
        name="register" 
        options={{ title: "Create Account" }} 
      />
      <Stack.Screen 
        name="forgot-password" 
        options={{ title: "Reset Password" }} 
      />
      */}
    </Stack>
  );
}