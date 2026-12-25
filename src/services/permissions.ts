import {
  getPermissionsAsync,
  requestPermissionsAsync,
  type GranularPermission,
  type PermissionResponse,
} from 'expo-media-library';
import { PermissionsAndroid, Platform } from 'react-native';
import type { AccessState } from '../types';

/** Só fotos e vídeos: o Vistra não pede acesso a músicas. */
const MEDIA: GranularPermission[] = ['photo', 'video'];

const { ACCESS_MEDIA_LOCATION, READ_EXTERNAL_STORAGE, READ_MEDIA_IMAGES, READ_MEDIA_VIDEO } =
  PermissionsAndroid.PERMISSIONS;

/** Acesso total, perguntado direto ao Android. */
async function hasFullAccess(): Promise<boolean> {
  const needed = Number(Platform.Version) >= 33 ? [READ_MEDIA_IMAGES, READ_MEDIA_VIDEO] : [READ_EXTERNAL_STORAGE];
  const granted = await Promise.all(needed.map((permission) => PermissionsAndroid.check(permission)));
  return granted.every(Boolean);
}

/**
 * A biblioteca trata a permissão de localização das fotos como parte do acesso: sem ela, um acesso
 * total aparece como "parcial" ou "negado". Por isso o acesso total é conferido à parte.
 */
async function toAccessState(response: PermissionResponse): Promise<AccessState> {
  const canAskAgain = response.canAskAgain;
  if (await hasFullAccess()) return { access: 'all', canAskAgain };
  return { access: response.accessPrivileges === 'limited' ? 'partial' : 'none', canAskAgain };
}

export async function getAccess(): Promise<AccessState> {
  return toAccessState(await getPermissionsAsync(false, MEDIA));
}

export async function requestAccess(): Promise<AccessState> {
  return toAccessState(await requestPermissionsAsync(false, MEDIA));
}

/**
 * Permissão para ler a foto exata, com a localização gravada nela. Serve só para comparar os
 * arquivos: o Vistra não lê nem mostra o local. Devolve falso se o Android negar.
 */
export async function ensureMediaLocation(): Promise<boolean> {
  try {
    if (await PermissionsAndroid.check(ACCESS_MEDIA_LOCATION)) return true;
    return (await PermissionsAndroid.request(ACCESS_MEDIA_LOCATION)) === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    return false;
  }
}
