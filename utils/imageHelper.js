import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

const IMAGES_DIR = `${FileSystem.documentDirectory}bikeservice_images/`;

async function ensureDir() {
  const info = await FileSystem.getInfoAsync(IMAGES_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(IMAGES_DIR, { intermediates: true });
  }
}

export async function pickImage(options = {}) {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    return { error: 'Permission to access gallery denied' };
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    quality: 0.8,
    ...options,
  });
  if (result.canceled) return { canceled: true };
  const uri = result.assets[0].uri;
  return await copyToAppStorage(uri);
}

export async function takePhoto(options = {}) {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    return { error: 'Permission to use camera denied' };
  }
  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    quality: 0.8,
    ...options,
  });
  if (result.canceled) return { canceled: true };
  const uri = result.assets[0].uri;
  return await copyToAppStorage(uri);
}

async function copyToAppStorage(uri) {
  await ensureDir();
  const filename = `img_${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
  const destPath = `${IMAGES_DIR}${filename}`;
  await FileSystem.copyAsync({ from: uri, to: destPath });
  return { path: destPath };
}

export function getImageUri(path) {
  if (!path) return null;
  return path.startsWith('file://') ? path : `file://${path}`;
}
