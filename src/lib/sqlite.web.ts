/**
 * Expo SQLite web support depends on WASM assets that are not required for
 * the Android and iOS foundation. Native SQLite remains the offline store.
 */
export async function openLocalDatabase(): Promise<null> {
  return null;
}
