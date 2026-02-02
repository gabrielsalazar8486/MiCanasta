import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme as NavDark } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import StoresScreen from '../screens/StoresScreen';
import StoreDetailScreen from '../screens/StoreDetailScreen';
import ProductsScreen from '../screens/ProductsScreen';
import CompareScreen from '../screens/CompareScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ImportExportScreen from '../screens/ImportExportScreen';
import AddPriceToStoreScreen from '../screens/AddPriceToStoreScreen';
import ShoppingListsScreen from '../screens/ShoppingListsScreen';
import ShoppingListDetailScreen from '../screens/ShoppingListDetailScreen';
import { useTheme } from '../theme/ThemeContext';

export type RootStackParamList = {
  Home: undefined;
  Stores: undefined;
  StoreDetail: { storeId: number };
  Products: undefined;
  AddPriceToStore: { storeId: number; productId?: number; productName?: string; currentPriceBs?: number; currentPriceUsd?: number };
  Compare: { productId?: number } | undefined;
  ShoppingLists: undefined;
  ShoppingListDetail: { listId: number; listName: string };
  Settings: undefined;
  ImportExport: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigatorWrapper() {
  const { colors, isDark } = useTheme();

  const navTheme = {
    ...(isDark ? NavDark : DefaultTheme),
    colors: {
      ...(isDark ? NavDark : DefaultTheme).colors,
      background: colors.bgPrimary,
      card: colors.headerBg,
      text: colors.headerText,
      primary: colors.emerald,
      border: colors.border,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.headerBg },
          headerTintColor: colors.headerText,
          headerTitleStyle: { fontWeight: '700', fontSize: 18 },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'MiCanasta', headerShown: false }} />
        <Stack.Screen name="Stores" component={StoresScreen} options={{ title: 'Tiendas' }} />
        <Stack.Screen name="StoreDetail" component={StoreDetailScreen} options={{ title: 'Detalle de Tienda' }} />
        <Stack.Screen name="Products" component={ProductsScreen} options={{ title: 'Productos' }} />
        <Stack.Screen name="AddPriceToStore" component={AddPriceToStoreScreen} options={{ title: 'Agregar Precio' }} />
        <Stack.Screen name="Compare" component={CompareScreen} options={{ title: 'Comparar Precios' }} />
        <Stack.Screen name="ShoppingLists" component={ShoppingListsScreen} options={{ title: 'Listas de Compras' }} />
        <Stack.Screen name="ShoppingListDetail" component={ShoppingListDetailScreen} options={{ title: 'Lista' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Configuracion' }} />
        <Stack.Screen name="ImportExport" component={ImportExportScreen} options={{ title: 'Exportar / Importar' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
