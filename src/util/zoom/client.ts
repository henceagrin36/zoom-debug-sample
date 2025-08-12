import type { VideoClient } from "@zoom/videosdk";
import ZoomVideoSDK from "@zoom/videosdk";

// Not intended to be used directly; use getClient instead.
let _client: typeof VideoClient | null = null;
let _clientInitializationPromise: ReturnType<
  (typeof VideoClient)["init"]
> | null = null;

/** Ensures the client is asynchronously initialized before it can be used. */
export async function getClient(): Promise<typeof VideoClient> {
  // Ensure the client is only initialized once even if called multiple times
  if (!_client) {
    _client = ZoomVideoSDK.createClient();
    _clientInitializationPromise = _client.init("en-US", "Global", {
      patchJsMedia: true,
      stayAwake: true,
      leaveOnPageUnload: true,
    });
  }

  await _clientInitializationPromise;
  return _client;
}
