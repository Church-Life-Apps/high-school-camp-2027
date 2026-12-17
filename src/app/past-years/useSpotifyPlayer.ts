"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Minimal types for Spotify's iFrame API:
// https://developer.spotify.com/documentation/embeds/references/iframe-api
type PlaybackState = {
  isPaused: boolean;
  isBuffering: boolean;
  position: number; // ms
  duration: number; // ms
};

type SpotifyController = {
  loadUri(uri: string): void;
  togglePlay(): void;
  destroy(): void;
  addListener(event: "ready", callback: () => void): void;
  addListener(event: "playback_update", callback: (e: { data: PlaybackState }) => void): void;
};

type SpotifyIFrameAPI = {
  createController(
    element: HTMLElement,
    options: { uri: string; width?: string | number; height?: string | number },
    callback: (controller: SpotifyController) => void,
  ): void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIFrameAPI) => void;
  }
}

// The API script only calls onSpotifyIframeApiReady once, so keep the result
// for when the page is visited again without a full reload.
let apiPromise: Promise<SpotifyIFrameAPI> | null = null;

function loadSpotifyApi() {
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      window.onSpotifyIframeApiReady = resolve;
      const script = document.createElement("script");
      script.src = "https://open.spotify.com/embed/iframe-api/v1";
      script.async = true;
      document.body.appendChild(script);
    });
  }
  return apiPromise;
}

const IDLE: PlaybackState = { isPaused: true, isBuffering: false, position: 0, duration: 0 };

// The design reserves 284px, but Spotify renders a compact 152px player below
// 352px, so this is the smallest height that shows the track list.
export const EMBED_HEIGHT = 352;

/**
 * Mounts one Spotify embed inside `hostRef` and exposes its playback state.
 * Call `load(uri)` to switch playlists without rebuilding the embed, and
 * `reload()` to rebuild it.
 */
export function useSpotifyPlayer(initialUri: string) {
  const hostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SpotifyController | null>(null);
  const uriRef = useRef(initialUri);
  const [ready, setReady] = useState(false);
  const [playback, setPlayback] = useState<PlaybackState>(IDLE);
  // Bumped by reload() to rebuild the embed, e.g. after signing in to Spotify.
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    // The API replaces this element with its iframe, so it can't be a React-managed node.
    const target = document.createElement("div");
    host.appendChild(target);

    loadSpotifyApi().then((api) => {
      if (cancelled) return;
      api.createController(target, { uri: uriRef.current, width: "100%", height: EMBED_HEIGHT }, (controller) => {
        if (cancelled) {
          controller.destroy();
          return;
        }
        controllerRef.current = controller;
        controller.addListener("ready", () => setReady(true));
        controller.addListener("playback_update", (e) => setPlayback(e.data));
      });
    });

    return () => {
      cancelled = true;
      controllerRef.current?.destroy();
      controllerRef.current = null;
      host.replaceChildren();
    };
  }, [generation]);

  const load = useCallback((uri: string) => {
    uriRef.current = uri;
    setPlayback(IDLE);
    controllerRef.current?.loadUri(uri);
  }, []);

  const togglePlay = useCallback(() => controllerRef.current?.togglePlay(), []);

  const reload = useCallback(() => {
    setReady(false);
    setPlayback(IDLE);
    setGeneration((g) => g + 1);
  }, []);

  return { hostRef, ready, playback, load, togglePlay, reload };
}
