import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SQLiteProvider } from 'expo-sqlite';
import { migrateDbIfNeeded } from './src/database/init';
import { ThemeProvider } from './src/theme/ThemeContext';
import AppNavigatorWrapper from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SQLiteProvider databaseName="micanasta.db" onInit={migrateDbIfNeeded}>
      <ThemeProvider>
        <AppNavigatorWrapper />
      </ThemeProvider>
    </SQLiteProvider>
  );
}
