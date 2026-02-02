import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface DividerProps {
  marginVertical?: number;
  color?: string;
}

export function Divider({ marginVertical = 12, color }: DividerProps) {
  const { colors } = useTheme();
  return <View style={{ height: 1, backgroundColor: color ?? colors.border, marginVertical }} />;
}
