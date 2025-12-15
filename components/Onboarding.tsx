import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import Animated, { FadeIn, SlideOutUp, SlideInDown, useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

interface OnboardingProps {
  onComplete: () => void;
}

const { width, height } = Dimensions.get('window');

const STEPS = [
  { id: 0, title: "VoiceFlow", subtitle: "Your life, organized at the speed of sound.", emoji: "⚡️" },
  { id: 1, title: "Just Speak", subtitle: "No typing. Just say 'Remind me to buy milk'.", emoji: "🎙️" },
  { id: 2, title: "AI Powered", subtitle: "Gemini 2.5 intelligently tags & prioritizes.", emoji: "🧠" },
  { id: 3, title: "Stay Focused", subtitle: "We'll handle the clutter. You handle the doing.", emoji: "🎯" }
];

// Replaces 3D particles with an animated gradient blob background
const AnimatedBackground = () => {
    const scale = useSharedValue(1);
    
    React.useEffect(() => {
        scale.value = withRepeat(withSequence(withTiming(1.2, { duration: 4000 }), withTiming(1, { duration: 4000 })), -1, true);
    }, []);

    const style = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }]
    }));

    return (
        <View className="absolute inset-0 bg-stone-950 overflow-hidden">
             <Animated.View style={[{ position: 'absolute', top: -100, left: -100, width: width, height: width, borderRadius: width/2, backgroundColor: '#581c87', opacity: 0.3, blurRadius: 50 }, style]} />
             <View className="absolute bottom-0 right-0 w-[300px] h-[300px] rounded-full bg-orange-900/30 blur-3xl" />
        </View>
    );
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const step = STEPS[currentStep];

  return (
    <Animated.View exiting={SlideOutUp.duration(500)} className="flex-1 bg-stone-950">
      <AnimatedBackground />
      
      {/* Progress Bars */}
      <View className="flex-row gap-2 px-6 pt-16 z-10">
        {STEPS.map((_, i) => (
          <View key={i} className={`h-1 flex-1 rounded-full ${i <= currentStep ? 'bg-white' : 'bg-white/20'}`} />
        ))}
      </View>

      <View className="flex-1 justify-end pb-20 px-8">
        <Animated.View 
            key={currentStep} 
            entering={SlideInDown.springify().damping(20)} 
            className="items-start"
        >
            <Text className="text-6xl mb-6">{step.emoji}</Text>
            <Text className="text-5xl font-bold text-white mb-4 leading-tight">{step.title}</Text>
            <Text className="text-xl text-stone-300 font-light leading-relaxed mb-10">
                {step.subtitle}
            </Text>
            
            <TouchableOpacity 
                onPress={handleNext}
                className="w-full bg-white/10 border border-white/20 py-4 rounded-full items-center justify-center backdrop-blur-md"
            >
                <Text className="text-white font-bold text-lg tracking-widest uppercase">
                    {currentStep === STEPS.length - 1 ? "Get Started" : "Continue"}
                </Text>
            </TouchableOpacity>
        </Animated.View>
      </View>
    </Animated.View>
  );
};
