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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";

const { width, height } = Dimensions.get("window");

// API Base URL - Use your computer's IP address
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
export default function SignUp() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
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
     VALIDATION FUNCTIONS
  =========================== */
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isStrongPassword = (password: string) => {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
    return passwordRegex.test(password);
  };

  /* ===========================
     SIGN UP HANDLER
  =========================== */
  const handleSignUp = async () => {
    // Validation
    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      showAlert("Error", "Please fill in all fields", 'error');
      return;
    }

    if (fullName.trim().length < 3) {
      showAlert("Error", "Full name must be at least 3 characters", 'error');
      return;
    }

    if (!isValidEmail(email)) {
      showAlert("Error", "Please enter a valid email address", 'error');
      return;
    }

    if (!isStrongPassword(password)) {
      showAlert("Error", "Password must be at least 8 characters with uppercase, lowercase, and number", 'error');
      return;
    }

    if (password !== confirmPassword) {
      showAlert("Error", "Passwords do not match", 'error');
      return;
    }

    if (!agreeTerms) {
      showAlert("Warning", "Please agree to the Terms & Conditions", 'warning');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullname: fullName.trim(),
          email: email.trim().toLowerCase(),
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showAlert("Success", "Account created successfully!", 'success');
        
        // Navigate to login after successful signup
        setTimeout(() => {
          router.replace("/auth/login");
        }, 1500);
      } else {
        // Handle specific error messages from server
        if (response.status === 409) {
          showAlert("Error", "Email already registered. Please use a different email or login.", 'error');
        } else {
          showAlert("Error", data.message || "Failed to create account", 'error');
        }
      }
    } catch (error) {
      console.error('Signup error:', error);
      showAlert("Error", "Network error. Please check your connection.", 'error');
    } finally {
      setLoading(false);
    }
  };

  /* ===========================
     NAVIGATION
  =========================== */
  const goToLogin = () => {
    router.push("/auth/login");
  };

  const goToTerms = () => {
    showAlert("Info", "Terms & Conditions", 'info');
    // Navigate to terms page
    // router.push("/terms");
  };

  const goToPrivacy = () => {
    showAlert("Info", "Privacy Policy", 'info');
    // Navigate to privacy page
    // router.push("/privacy");
  };

  /* ===========================
     RENDER
  =========================== */
  return (
    <LinearGradient colors={["#8B0000", "#1A0000"]} style={styles.container}>
      <Stack.Screen options={{ 
        headerShown: true,
        headerTitle: "",
        headerTransparent: true,
        headerTintColor: "#FFD966",
        headerBackTitle: "Back",
      }} />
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
          {/* Logo Section */}
          <View style={styles.logoContainer}>
            <Image 
              source={require('../assets/images/logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* Create Account Text */}
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeTitle}>Create Account</Text>
            <Text style={styles.welcomeSubtitle}>Sign up to get started</Text>
          </View>

          {/* Sign Up Form */}
          <View style={styles.formContainer}>
            {/* Full Name Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>
            </View>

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
                  placeholder="Create a password"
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
              <Text style={styles.passwordHint}>
                Min. 8 chars with uppercase, lowercase & number
              </Text>
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Confirm Password</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Confirm your password"
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeIcon}
                  disabled={loading}
                >
                  <Ionicons 
                    name={showConfirmPassword ? "eye" : "eye-off"} 
                    size={22} 
                    color="#FFD966" 
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Terms & Conditions */}
            <View style={styles.termsContainer}>
              <TouchableOpacity
                style={styles.checkboxContainer}
                onPress={() => setAgreeTerms(!agreeTerms)}
                disabled={loading}
              >
                <View style={[
                  styles.checkbox,
                  agreeTerms && styles.checkboxChecked
                ]}>
                  {agreeTerms && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>
                  I agree to the{' '}
                </Text>
              </TouchableOpacity>
              <View style={styles.termsLinks}>
                <TouchableOpacity onPress={goToTerms} disabled={loading}>
                  <Text style={styles.termsLink}>Terms</Text>
                </TouchableOpacity>
                <Text style={styles.andText}> & </Text>
                <TouchableOpacity onPress={goToPrivacy} disabled={loading}>
                  <Text style={styles.termsLink}>Privacy Policy</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Sign Up Button */}
            <TouchableOpacity
              style={styles.signupButton}
              onPress={handleSignUp}
              disabled={loading}
            >
              <LinearGradient
                colors={["#FFD966", "#FFD966"]}
                style={styles.signupGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                {loading ? (
                  <ActivityIndicator color="#8B0000" size="small" />
                ) : (
                  <Text style={styles.signupText}>CREATE ACCOUNT</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Login Link */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={goToLogin} disabled={loading}>
                <Text style={styles.loginLink}>Sign In</Text>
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

  // Logo Styles
  logoContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  logoImage: {
    width: 200,
    height: 150,
  },

  // Welcome Text
  welcomeContainer: {
    alignItems: 'center',
    marginBottom: 20,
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
    marginBottom: 15,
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
  passwordHint: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    marginTop: 5,
    marginLeft: 5,
  },

  // Terms Container
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 20,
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
  termsLinks: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  termsLink: {
    color: '#FFD966',
    fontSize: 14,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  andText: {
    color: '#fff',
    fontSize: 14,
  },

  // Sign Up Button
  signupButton: {
    height: 55,
    borderRadius: 27.5,
    overflow: 'hidden',
    marginBottom: 20,
  },
  signupGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    color: '#8B0000',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  // Login Link
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    color: '#fff',
    fontSize: 14,
  },
  loginLink: {
    color: '#FFD966',
    fontSize: 14,
    fontWeight: 'bold',
  },
});