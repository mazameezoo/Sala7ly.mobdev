import { useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { setDraftPhoto } from '../services/photoDraft';

export function useCameraPreview(onDone: () => void) {
  const cameraRef = useRef<CameraView>(null);
  const [permission, askPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const takePhoto = async () => {
    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.5 });
      if (!photo) {
        setError('Camera is not ready. Try again.');
        return;
      }
      setPhotoUri(photo.uri);
      setError(null);
    } catch {
      setError('Could not take the photo. Try again.');
    }
  };

  const retake = () => setPhotoUri(null);

  const confirmPhoto = () => {
    setDraftPhoto(photoUri);
    onDone();
  };

  const permissionMessage =
    permission && !permission.canAskAgain
      ? 'Camera access is blocked. Enable it in Settings > Expo Go > Camera.'
      : 'Camera permission is needed to take a photo of the hazard.';

  return {
    cameraRef,
    loadingPermission: !permission,
    granted: permission?.granted ?? false,
    permissionMessage,
    askPermission,
    photoUri,
    error,
    takePhoto,
    retake,
    confirmPhoto,
  };
}
