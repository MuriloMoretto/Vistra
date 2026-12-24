import {
  getPermissionsAsync,
  requestPermissionsAsync,
  type GranularPermission,
  type PermissionResponse,
} from 'expo-media-library';
import type { AccessState } from '../types';

/** Só fotos e vídeos: o Vistra não pede acesso a músicas. */
const MEDIA: GranularPermission[] = ['photo', 'video'];

function toAccessState(response: PermissionResponse): AccessState {
  const canAskAgain = response.canAskAgain;
  if (!response.granted) return { access: 'none', canAskAgain };
  return { access: response.accessPrivileges === 'limited' ? 'partial' : 'all', canAskAgain };
}

export async function getAccess(): Promise<AccessState> {
  return toAccessState(await getPermissionsAsync(false, MEDIA));
}

export async function requestAccess(): Promise<AccessState> {
  return toAccessState(await requestPermissionsAsync(false, MEDIA));
}
