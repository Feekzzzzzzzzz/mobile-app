import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get("window");

const API_BASE_URL = "http://192.168.100.15:3000"; 

/* ===========================
   TYPES
=========================== */
type AlertType = {
  visible: boolean;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
};

/* ===========================
   MAIN COMPONENT
=========================== */
export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertType>({
    visible: false,
    title: '',
    message: '',
    type: 'info',
  });

  /* ===========================
     ALERT FUNCTIONS
  =========================== */
  const showAlert = (title: string, message: string, type: 'info' | 'warning' | 'success' | 'error' = 'info') => {
    setAlert({ visible: true, title, message, type });
    // Auto hide after 3 seconds
    setTimeout(() => {
      setAlert(prev => ({ ...prev, visible: false }));
    }, 3000);
  };

  const hideAlert = () => {
    setAlert(prev => ({ ...prev, visible: false }));
  };

  /* ===========================
     LOGIN HANDLER
  =========================== */
  const handleLogin = async () => {
    // Validation
    if (!email.trim() || !password.trim()) {
      showAlert("Error", "Please fill in all fields", 'error');
      return;
    }

    if (!isValidEmail(email)) {
      showAlert("Error", "Please enter a valid email address", 'error');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Save user data to AsyncStorage
        await AsyncStorage.setItem('userToken', 'logged_in');
        await AsyncStorage.setItem('userId', data.user.id.toString());
        await AsyncStorage.setItem('userName', data.user.fullname);
        await AsyncStorage.setItem('userEmail', data.user.email);
        if (data.user.profile_picture) {
          await AsyncStorage.setItem('userProfilePic', data.user.profile_picture);
        }

        showAlert("Success", "Login successful!", 'success');
        
        // Navigate to main app after successful login
        setTimeout(() => {
          router.replace("../app/tabs/home");
        }, 1500);
      } else {
        showAlert("Error", data.message || "Invalid email or password", 'error');
      }
    } catch (error) {
      console.error('Login error:', error);
      showAlert("Error", "Network error. Please check your connection.", 'error');
    } finally {
      setLoading(false);
    }
  };

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleForgotPassword = () => {
    showAlert("Info", "Password reset link sent to your email", 'info');
  };

  const handleSignUp = () => {
    router.push("/auth/signup");
  };

  /* ===========================
     RENDER
  =========================== */
  return (
    <LinearGradient colors={["#8B0000", "#1A0000"]} style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />

      {/* Custom Alert */}
      {alert.visible && (
        <View style={[
          styles.alertContainer,
          alert.type === 'success' && styles.alertSuccess,
          alert.type === 'error' && styles.alertError,
          alert.type === 'warning' && styles.alertWarning,
          alert.type === 'info' && styles.alertInfo,
        ]}>
          <Text style={styles.alertIcon}>
            {alert.type === 'success' && '✓'}
            {alert.type === 'error' && '✗'}
            {alert.type === 'warning' && '⚠'}
            {alert.type === 'info' && 'ℹ'}
          </Text>
          <Text style={styles.alertText}>{alert.message}</Text>
          <TouchableOpacity onPress={hideAlert} style={styles.alertClose}>
            <Text style={styles.alertCloseText}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Section - Only Image */}
          <View style={styles.logoContainer}>
            <Image 
              source={require('../assets/images/logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* Welcome Back Text */}
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeTitle}>Welcome Back!</Text>
            <Text style={styles.welcomeSubtitle}>Sign in to continue</Text>
          </View>

          {/* Login Form */}
          <View style={styles.formContainer}>
            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIcon}
                  disabled={loading}
                >
                  <Ionicons 
                    name={showPassword ? "eye" : "eye-off"} 
                    size={22} 
                    color="#FFD966"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Remember Me & Forgot Password */}
            <View style={styles.rowContainer}>
              <TouchableOpacity
                style={styles.checkboxContainer}
                onPress={() => setRememberMe(!rememberMe)}
                disabled={loading}
              >
                <View style={[
                  styles.checkbox,
                  rememberMe && styles.checkboxChecked
                ]}>
                  {rememberMe && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Remember me</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleForgotPassword} disabled={loading}>
                <Text style={styles.forgotPassword}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={styles.loginButton}
              onPress={handleLogin}
              disabled={loading}
            >
              <LinearGradient
                colors={["#FFD966", "#FFD966"]}
                style={styles.loginGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                {loading ? (
                  <ActivityIndicator color="#8B0000" size="small" />
                ) : (
                  <Text style={styles.loginText}>SIGN IN</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Sign Up Link */}
            <View style={styles.signupContainer}>
              <Text style={styles.signupText}>Don't have an account? </Text>
              <TouchableOpacity onPress={handleSignUp} disabled={loading}>
                <Text style={styles.signupLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

/* ===========================
   STYLES (Keep your existing styles)
=========================== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },

  // Alert Styles
  alertContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: '#FFF1B0',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1000,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  alertSuccess: {
    borderColor: '#4CAF50',
  },
  alertError: {
    borderColor: '#F44336',
  },
  alertWarning: {
    borderColor: '#FF9800',
  },
  alertInfo: {
    borderColor: '#2196F3',
  },
  alertIcon: {
    fontSize: 18,
    marginRight: 10,
    color: '#8B0000',
  },
  alertText: {
    flex: 1,
    color: '#333',
    fontSize: 14,
  },
  alertClose: {
    padding: 5,
  },
  alertCloseText: {
    color: '#666',
    fontSize: 16,
  },

  // Logo Styles - Simplified
  logoContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  logoImage: {
    width: 250,
    height: 250,
  },

  // Welcome Text
  welcomeContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#FFD966',
  },

  // Form Styles
  formContainer: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    color: '#FFD966',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,217,102,0.3)',
    paddingHorizontal: 15,
  },
  input: {
    flex: 1,
    height: 50,
    color: '#fff',
    fontSize: 16,
  },
  eyeIcon: {
    padding: 10,
  },
  eyeIconText: {
    fontSize: 18,
  },

  // Row Container
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#FFD966',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#FFD966',
  },
  checkmark: {
    color: '#8B0000',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    color: '#fff',
    fontSize: 14,
  },
  forgotPassword: {
    color: '#FFD966',
    fontSize: 14,
    fontWeight: '600',
  },

  // Login Button
  loginButton: {
    height: 55,
    borderRadius: 27.5,
    overflow: 'hidden',
    marginBottom: 25,
  },
  loginGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    color: '#8B0000',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  // Sign Up
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    color: '#fff',
    fontSize: 14,
  },
  signupLink: {
    color: '#FFD966',
    fontSize: 14,
    fontWeight: 'bold',
  },
});