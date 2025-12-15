import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

// In React Native, we don't need to manually decode PCM to AudioBuffer in the same way.
// We save the Base64 to a file and play it using Expo AV.

export const playBase64Audio = async (base64String: string) => {
  try {
    const fileUri = FileSystem.documentDirectory + 'temp_response.mp3'; // Gemini usually returns MP3 or PCM wrapped
    
    // Gemini TTS returns raw audio bytes. If it's raw PCM, Expo AV might struggle without a header.
    // However, the standard Gemini generation usually returns MP3 if not specified as PCM.
    // Assuming the service requests valid audio.
    
    await FileSystem.writeAsStringAsync(fileUri, base64String, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const { sound } = await Audio.Sound.createAsync(
      { uri: fileUri },
      { shouldPlay: true }
    );
    
    await sound.playAsync();
    
    // Cleanup after playback
    sound.setOnPlaybackStatusUpdate(async (status) => {
      if (status.isLoaded && status.didJustFinish) {
        await sound.unloadAsync();
        // Optional: delete file
      }
    });

  } catch (error) {
    console.error('Error playing audio:', error);
  }
};

// Helper to convert file URI to Base64 for upload
export const uriToBase64 = async (uri: string): Promise<string> => {
  return await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
};
