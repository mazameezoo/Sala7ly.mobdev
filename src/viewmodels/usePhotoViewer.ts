import { useState } from 'react';
import { savePhotoToDevice } from '../services/photoService';

export function usePhotoViewer(uri: string | undefined) {
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const show = () => {
    if (!uri) return;
    setMessage(null);
    setVisible(true);
  };

  const hide = () => setVisible(false);

  const save = async () => {
    if (!uri || saving) return;
    setSaving(true);
    setMessage(null);
    try {
      await savePhotoToDevice(uri);
      setFailed(false);
      setMessage('Saved to your Photos.');
    } catch (e) {
      setFailed(true);
      setMessage(e instanceof Error ? e.message : 'Could not save the photo.');
    } finally {
      setSaving(false);
    }
  };

  return { visible, show, hide, save, saving, message, failed };
}
