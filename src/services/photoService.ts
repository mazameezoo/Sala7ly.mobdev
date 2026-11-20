import { File, Paths } from 'expo-file-system';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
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
