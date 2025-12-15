import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Audio } from 'expo-av';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

interface RecordButtonProps {
  isRecording: boolean;
  isProcessing: boolean;
  onStart: () => void;
  onStop: () => void;
}

export const RecordButton: React.FC<RecordButtonProps> = ({ 
  isRecording, 
  isProcessing, 
  onStart, 
  onStop 
}) => {
  // Animation Values
  const scale = useSharedValue(1);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.5);

  useEffect(() => {
    if (isRecording) {
      scale.value = withRepeat(withSequence(withTiming(1.1, { duration: 500 }), withTiming(1, { duration: 500 })), -1);
      ringScale.value = withRepeat(withTiming(2, { duration: 1500 }), -1);
      ringOpacity.value = withRepeat(withSequence(withTiming(0, { duration: 1500 }), withTiming(0.5, { duration: 0 })), -1);
    } else {
      scale.value = withTiming(1);
      ringScale.value = withTiming(1);
      ringOpacity.value = 0;
    }
  }, [isRecording]);

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isRecording) {
      onStop();
    } else {
      onStart();
    }
  };

  return (
    <View className="absolute bottom-24 left-0 right-0 items-center justify-center z-50">
      
      {/* Animated Ring */}
      <Animated.View 
        className="absolute w-16 h-16 rounded-full bg-red-500/30"
        style={ringStyle}
      />

      <TouchableOpacity
        onPress={handlePress}
        disabled={isProcessing}
        activeOpacity={0.8}
      >
        <Animated.View 
          style={buttonStyle}
          className={`
            w-16 h-16 rounded-full items-center justify-center shadow-lg
            ${isProcessing ? 'bg-white border-4 border-stone-200' : isRecording ? 'bg-red-500 border-4 border-red-100' : 'bg-stone-900 dark:bg-white'}
          `}
        >
          {isProcessing ? (
             <View className="w-6 h-6 border-2 border-stone-800 border-t-transparent rounded-full animate-spin" /> 
             // Note: animate-spin needs Tailwind CSS config in NativeWind or use Reanimated rotation
          ) : isRecording ? (
             <View className="w-6 h-6 bg-white rounded-sm" />
          ) : (
            // Mic Icon
            <View className="w-1.5 h-4 bg-white dark:bg-stone-900 rounded-full" />
          )}
        </Animated.View>
      </TouchableOpacity>

      {isRecording && (
        <View className="absolute -top-12 bg-red-500 px-3 py-1 rounded-full">
          <Text className="text-white text-[10px] font-bold tracking-widest">LISTENING...</Text>
        </View>
      )}
      
      {isProcessing && (
        <View className="absolute -top-12 bg-white dark:bg-stone-800 px-3 py-1 rounded-full shadow-sm">
           <Text className="text-stone-900 dark:text-white text-[10px] font-bold tracking-widest">THINKING...</Text>
        </View>
      )}

    </View>
  );
};
