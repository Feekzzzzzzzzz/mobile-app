import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: { display: 'none' },
      }}
    >
      <Tabs.Screen 
        name="home" 
        options={{ 
          title: "Home",
          headerShown: false,
          animation: "fade" 
        }} 
      />
      
      <Tabs.Screen 
        name="rate-feeds" 
        options={{ 
          title: "Reviews",
          headerShown: false,
          animation: 'shift'
        }} 
      />
    </Tabs>
  );
}