import { Redirect } from 'expo-router';

export default function Index() {
  const isAuthenticated = false;
  
  // Redirect based on auth status
  if (!isAuthenticated) {
    return <Redirect href="../auth/login" />;
  }
  
  return <Redirect href="../app/tabs/home" />;
}