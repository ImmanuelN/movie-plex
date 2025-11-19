import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '@/features/movies/screens/HomeScreen';
import { MovieDetailsScreen } from '@/features/movies/screens/MovieDetailsScreen';
import { SeriesDetailsScreen } from '@/features/tv/screens/SeriesDetailsScreen';
import { SearchScreen } from '@/features/search/screens/SearchScreen';
import { WatchlistScreen } from '@/features/watchlist/screens/WatchlistScreen';
import { SettingsScreen } from '@/features/settings/screens/SettingsScreen';
import { ActorScreen } from '@/features/actors/screens/ActorScreen';
import { RecentScreen } from '@/features/recent/screens/RecentScreen';
import { CategoriesScreen } from '@/features/categories/screens/CategoriesScreen';
import { RandomScreen } from '@/features/random/screens/RandomScreen';
import { useTheme } from '@/theme';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      <HomeStack.Screen name="MovieDetails" component={MovieDetailsScreen} />
      <HomeStack.Screen name="SeriesDetails" component={SeriesDetailsScreen} />
      <HomeStack.Screen name="Actor" component={ActorScreen} />
      <HomeStack.Screen name="Recent" component={RecentScreen} />
    </HomeStack.Navigator>
  );
}

export const BottomTabs: React.FC = () => {
  const theme = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerTitleStyle: { color: theme.colors.text },
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarStyle: { backgroundColor: theme.colors.surface, borderTopColor: 'transparent', elevation: 2 },
        tabBarBackground: () => (
          <View style={{ backgroundColor: theme.colors.surface }} />
        ),
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ color, size }) => {
          switch (route.name) {
            case 'Home':
              return <Ionicons name="home" color={color} size={size} />;
            case 'Search':
              return <Ionicons name="search" color={color} size={size} />;
            case 'Categories':
              return <Ionicons name="grid" color={color} size={size} />;
            case 'Random':
              return <Ionicons name="shuffle" color={color} size={size} />;
            case 'Watchlist':
              return <Ionicons name="bookmark" color={color} size={size} />;
            default:
              return null;
          }
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeStackNavigator} options={{ title: 'Home' }} />
      <Tab.Screen name="Search" component={SearchScreen} options={{ title: 'Search' }} />
      <Tab.Screen name="Categories" component={CategoriesScreen} options={{ title: 'Categories' }} />
      <Tab.Screen name="Random" component={RandomScreen} options={{ title: 'Random' }} />
      <Tab.Screen name="Watchlist" component={WatchlistScreen} options={{ title: 'Watchlist' }} />
    </Tab.Navigator>
  );
};

export default BottomTabs;
