import React, { useState, useEffect, useRef } from 'react';
import { View, Text, SafeAreaView, StatusBar, FlatList, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';

import { RecordButton } from './components/RecordButton';
import { Onboarding } from './components/Onboarding';
import { PERSONAS } from './constants';
import { Task, Persona, Priority } from './types';
import { parseVoiceCommand, speakConfirmation } from './services/geminiService';

// Simple Header Component inline for compactness
const Header = ({ darkMode, toggle }: any) => (
    <View className="pt-12 pb-6 px-6 flex-row justify-between items-end bg-transparent">
        <View>
            <Text className="text-stone-400 text-xs font-bold uppercase tracking-widest">Today</Text>
            <Text className="text-3xl font-bold text-stone-900 dark:text-white">Hello there 👋</Text>
        </View>
    </View>
);

// Simple Task Item inline
const TaskItem = ({ task, onDelete, onToggle }: any) => (
    <View className="mx-6 mb-3 p-4 bg-white dark:bg-stone-900 rounded-2xl shadow-sm border border-stone-100 dark:border-stone-800 flex-row items-center gap-4">
        <TouchableOpacity onPress={() => onToggle(task.id)} className={`w-6 h-6 rounded-full border-2 items-center justify-center ${task.completed ? 'bg-stone-800 border-stone-800' : 'border-stone-300'}`}>
            {task.completed && <View className="w-2.5 h-2.5 bg-white rounded-full" />}
        </TouchableOpacity>
        <View className="flex-1">
            <Text className={`font-semibold text-base ${task.completed ? 'text-stone-400 line-through' : 'text-stone-800 dark:text-white'}`}>{task.title}</Text>
            {task.description && <Text numberOfLines={1} className="text-stone-500 text-xs">{task.description}</Text>}
        </View>
        <TouchableOpacity onPress={() => onDelete(task.id)}>
             <Text className="text-stone-300 font-bold text-xl">×</Text>
        </TouchableOpacity>
    </View>
);

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentPersona, setCurrentPersona] = useState<Persona>(PERSONAS[0]);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [permissionResponse, requestPermission] = Audio.usePermissions();
  
  // Audio Recording Ref
  const recordingRef = useRef<Audio.Recording | null>(null);

  useEffect(() => {
    loadData();
    requestPermission();
  }, []);

  useEffect(() => {
    saveData();
  }, [tasks]);

  const loadData = async () => {
    const savedTasks = await AsyncStorage.getItem('voiceflow-tasks');
    const onboarded = await AsyncStorage.getItem('voiceflow-onboarded');
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (onboarded === 'true') setShowOnboarding(false);
  };

  const saveData = async () => {
    await AsyncStorage.setItem('voiceflow-tasks', JSON.stringify(tasks));
  };

  const startRecording = async () => {
    try {
      if (permissionResponse?.status !== 'granted') {
        await requestPermission();
      }
      
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
         Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      recordingRef.current = recording;
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    setIsRecording(false);
    setIsProcessing(true);
    
    try {
        if (!recordingRef.current) return;
        
        await recordingRef.current.stopAndUnloadAsync();
        const uri = recordingRef.current.getURI();
        recordingRef.current = null;

        if (uri) {
            const result = await parseVoiceCommand(uri, currentPersona);
            if (result.task) {
                const newTask: Task = {
                    id: Date.now().toString(),
                    title: result.task.title,
                    description: result.task.description,
                    priority: result.task.priority as Priority,
                    date: result.task.date,
                    recurrence: result.task.recurrence as any,
                    tags: result.task.tags,
                    completed: false,
                    createdAt: Date.now()
                };
                setTasks(prev => [newTask, ...prev]);
            }
            if (result.confirmationText) {
                await speakConfirmation(result.confirmationText, currentPersona.voiceName);
            }
        }
    } catch (error) {
        Alert.alert("Error", "Could not understand audio");
    } finally {
        setIsProcessing(false);
    }
  };

  if (showOnboarding) {
      return <Onboarding onComplete={() => {
          setShowOnboarding(false);
          AsyncStorage.setItem('voiceflow-onboarded', 'true');
      }} />;
  }

  return (
    <View className="flex-1 bg-[#FAFAF9] dark:bg-stone-950">
      <StatusBar barStyle="dark-content" />
      
      {/* Background Blobs (Simplified for Native) */}
      <View className="absolute top-0 left-0 right-0 h-64 bg-stone-100 dark:bg-stone-900/50 opacity-50" />
      
      <SafeAreaView className="flex-1">
        <Header />
        
        <FlatList 
            data={tasks}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
                <TaskItem 
                    task={item} 
                    onDelete={(id: string) => setTasks(prev => prev.filter(t => t.id !== id))}
                    onToggle={(id: string) => setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))}
                />
            )}
            contentContainerStyle={{ paddingBottom: 150 }}
            ListEmptyComponent={
                <View className="items-center justify-center mt-20">
                    <Text className="text-stone-400">No tasks yet. Tap the mic.</Text>
                </View>
            }
        />

        <RecordButton 
            isRecording={isRecording}
            isProcessing={isProcessing}
            onStart={startRecording}
            onStop={stopRecording}
        />
      </SafeAreaView>
    </View>
  );
}
