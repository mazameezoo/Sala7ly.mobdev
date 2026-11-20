import { useRef, useState } from 'react';
import { Linking } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { setDraftPhoto } from '../services/photoDraft';
import { pickPhotoFromGallery } from '../services/photoService';

export function useCameraPreview(onDone: () => void) {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [taking, setTaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const takePhoto = async () => {
    if (taking || !cameraRef.current) return;
    setTaking(true);
    setError(null);
    try {
      const picture = await cameraRef.current.takePictureAsync({ quality: 0.5 });
      setPhotoUri(picture.uri);
    } catch {
      setError('Could not take the photo. Please try again.');
    } finally {
      setTaking(false);
    }
  };

  const pickFromGallery = async () => {
    setError(null);
    try {
      const uri = await pickPhotoFromGallery();
      if (uri) setPhotoUri(uri);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not open your photos.');
    }
  };

  const confirmPhoto = () => {
    if (!photoUri) return;
    setDraftPhoto(photoUri);
    onDone();
  };

  const blocked = permission !== null && !permission.granted && !permission.canAskAgain;

  return {
    cameraRef,
    loadingPermission: permission === null,
    granted: permission?.granted ?? false,
    blocked,
    askPermission: requestPermission,
    openSettings: () => Linking.openSettings(),
    photoUri,
    taking,
    error,
    takePhoto,
    pickFromGallery,
    retake: () => setPhotoUri(null),
    confirmPhoto,
  };
}
