import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const SIZES = { sm: { box: 36, icon: 18, radius: 10 }, md: { box: 48, icon: 24, radius: 14 }, lg: { box: 56, icon: 28, radius: 16 } };

interface IconCircleProps {
  name: keyof typeof Ionicons.glyphMap;
  size?: 'sm' | 'md' | 'lg';
  color: string;
  bgColor: string;
}

export function IconCircle({ name, size = 'md', color, bgColor }: IconCircleProps) {
  const s = SIZES[size];
  return (
    <View style={{ width: s.box, height: s.box, borderRadius: s.radius, backgroundColor: bgColor, justifyContent: 'center', alignItems: 'center' }}>
      <Ionicons name={name} size={s.icon} color={color} />
    </View>
  );
}
