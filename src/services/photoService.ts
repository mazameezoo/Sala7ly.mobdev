import { File, Paths } from 'expo-file-system';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as ImagePicker from 'expo-image-picker';
import { dbError } from './helpers';

export async function savePhotoToDevice(uri: string): Promise<void> {
  const permission = await requestPermissionsAsync(true);
  if (!permission.granted) {
    throw new Error('Allow photo access in Settings to save the picture.');
  }
  try {
    let localUri = uri;
    if (uri.startsWith('http')) {
      const target = new File(Paths.cache, `sala7ly-${Date.now()}.jpg`);
      const downloaded = await File.downloadFileAsync(uri, target);
      localUri = downloaded.uri;
    }
    await Asset.create(localUri);
  } catch (e) {
    throw dbError(e as { message?: string }, 'Could not save the photo. Please try again.');
  }
}

export async function pickPhotoFromGallery(): Promise<string | null> {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5 });
    if (result.canceled) return null;
    return result.assets[0]?.uri ?? null;
  } catch {
    throw new Error('Could not open your photos. Please try again.');
  }
}
