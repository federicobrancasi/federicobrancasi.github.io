import type { Film, FileTrailer, Trailer, YouTubeTrailer } from './films';
import { clamp } from './util';

export type PlayerStatus = 'none' | 'loading' | 'playing' | 'flicker';

export interface Progress {
  time: number;
  duration: number;
  /** Whether the trailer can be moved through (see seek). */
  seekable: boolean;
}

interface PlayerEvents {
  onEnded?(): void;
  onStatus?(status: PlayerStatus): void;
  /** The browser refused sound, so the trailer plays muted. */
  onMuted?(): void;
}

/**
 * Plays films' trailers in a box, filling it. Until a trailer plays, or when a film has none, the box shows the
 * film's poster slowly panning, like a still from it.
 */
export interface Player {
  readonly status: PlayerStatus;
  readonly muted: boolean;
  /** Whether the trailer is paused: by a press, or because the browser wouldn't start it (then a press starts it). */
  readonly paused: boolean;
  /** The film whose trailer it has, while it has one. */
  readonly film: Film | null;
  /** The trailer file's video, while one plays: it goes full screen in the browser's own player. */
  readonly video: HTMLVideoElement | null;
  /** Shows a film: its poster at once, its trailer once the choice has settled for a moment. */
  show(film: Film): void;
  /** During a shuffle: shows a film's small poster at once and loads nothing, so films can flick past. */
  flicker(film: Film): void;
  /** Plays the trailer on from where it was paused. */
  play(): void;
  /** Pauses the trailer where it is: it stays, and moving it keeps it paused. */
  pause(): void;
  /** Stops the trailer as its screen goes away; showing the film again starts it over. */
  stop(): void;
  setMuted(muted: boolean): void;
  /** The time and length of the trailer while it plays. */
  progress(): Progress | null;
  /**
   * Moves the playing trailer, if it can be moved, to `time` seconds. While `held` (in a drag) it waits there, paused;
   * otherwise it plays on from there, unless it was paused. Its progress shows the time asked for until the trailer has
   * caught up.
   */
  seek(time: number, held?: boolean): void;
  dispose(): void;
}

/** What the player shares with its sources. */
interface Shared {
  film: Film | null;
  muted: boolean;
  events: PlayerEvents;
  setStatus(status: PlayerStatus): void;
}

/**
 * How a source moves its trailer: `drag` waits wherever a drag has got to, `hold` jumps there and stays paused, and
 * `play` jumps there and plays on.
 */
type SeekMode = 'drag' | 'hold' | 'play';

/** A way of playing trailers, in a container of its own in the box. */
interface Source {
  readonly container: HTMLElement;
  readonly ready: boolean;
  /** Whether its trailer is paused (or has ended). */
  readonly paused: boolean;
  /** Whether the browser refused to start its trailer, even without sound. */
  readonly blocked: boolean;
  /** Its video element, if it plays files. */
  readonly video: HTMLVideoElement | null;
  /** Plays the current film's trailer. */
  load(): void;
  /** Plays its trailer on from where it is. */
  play(): void;
  pause(): void;
  /** Lets go of whatever it was playing. */
  stop(): void;
  setMuted(muted: boolean): void;
  progress(): Progress | null;
  /** Moves to `time` seconds into the trailer (see SeekMode). */
  seek(time: number, mode: SeekMode): void;
  dispose(): void;
}

const VOLUME = 0.85;

export function createPlayer(box: HTMLElement, events: PlayerEvents = {}): Player {
  box.classList.add('tp');
  const still = document.createElement('div');
  still.className = 'tp-still';
  const backdrop = new Image();
  const poster = new Image();
  backdrop.alt = poster.alt = '';
  backdrop.className = 'bg';
  poster.className = 'poster';
  still.append(backdrop, poster);
  box.append(still);

  let status: PlayerStatus = 'none';
  let timer = 0;
  let backdropAt = 0;
  let active: Source | null = null;
  const sources: Partial<Record<Trailer['kind'], Source>> = {};
  /** Where the trailer was last moved to, and when, and whether a drag is under way (it waits wherever that has got to). */
  let target: { time: number; at: number; drag: boolean } | null = null;
  /** Whether the trailer plays on after the move under way: it does unless it was paused when the move began. */
  let resume = true;
  /** Paused once it has played (a press, a drag, its end), or not started because the browser wouldn't. */
  const isPaused = () => (active !== null && shared.film !== null ? (status === 'playing' ? active.paused : active.blocked) : false);

  const setStatus = (next: PlayerStatus) => {
    status = next;
    if (next === 'playing') {
      box.dataset.playing = '';
    } else {
      delete box.dataset.playing;
    }
    events.onStatus?.(next);
  };
  const shared: Shared = { film: null, muted: true, events, setStatus };

  const sourceFor = (kind: Trailer['kind']): Source => {
    let source = sources[kind];
    if (!source) {
      source = kind === 'file' ? fileSource(shared) : youtubeSource(shared);
      box.insertBefore(source.container, still);
      sources[kind] = source;
    }
    return source;
  };

  const load = () => {
    const trailer = shared.film?.trailer ?? null;
    const next = trailer ? sourceFor(trailer.kind) : null;
    for (const source of Object.values(sources)) {
      source.container.hidden = source !== next;
      if (source !== next) {
        source.stop();
      }
    }
    active = next;
    next?.load();
  };

  return {
    get status() {
      return status;
    },
    get muted() {
      return shared.muted;
    },
    get paused() {
      return isPaused();
    },
    get film() {
      return shared.film;
    },
    get video() {
      return shared.film && active ? active.video : null;
    },
    show(film) {
      if (film === shared.film) {
        return;
      }
      shared.film = film;
      target = null;
      delete box.dataset.flicker;
      setStatus(film.trailer ? 'loading' : 'none');
      backdrop.src = poster.src = film.poster;
      window.clearTimeout(timer);
      active?.pause();
      timer = window.setTimeout(load, 380);
    },
    flicker(film) {
      window.clearTimeout(timer);
      if (shared.film) {
        active?.pause();
      }
      shared.film = null;
      target = null;
      status = 'flicker';
      box.dataset.flicker = '';
      delete box.dataset.playing;
      poster.src = film.thumb;
      // The blurred backdrop is costly to redraw: it follows at most five times a second.
      const now = performance.now();
      if (now - backdropAt > 200) {
        backdropAt = now;
        backdrop.src = film.thumb;
      }
    },
    play() {
      if (active && shared.film) {
        target = null;
        active.play();
      }
    },
    pause() {
      if (active && shared.film && status === 'playing') {
        active.pause();
      }
    },
    stop() {
      window.clearTimeout(timer);
      active?.pause();
      shared.film = null;
      target = null;
    },
    setMuted(muted) {
      shared.muted = muted;
      for (const source of Object.values(sources)) {
        source.setMuted(muted);
      }
    },
    progress() {
      const progress = status === 'playing' && active?.ready ? active.progress() : null;
      if (!progress || !target) {
        return progress;
      }
      // A seek takes a moment (YouTube's clock lags it): the time asked for shows until the trailer is there.
      if (target.drag || (Math.abs(progress.time - target.time) > 0.75 && performance.now() - target.at < 1500)) {
        return { ...progress, time: target.time };
      }
      target = null;
      return progress;
    },
    seek(time, held = false) {
      const progress = status === 'playing' && active?.ready ? active.progress() : null;
      if (!progress?.seekable) {
        return;
      }
      // Not quite to the end, so that a trailer moved there still ends, and the next film's comes on.
      const to = clamp(time, 0, Math.max(0, progress.duration - 0.25));
      // A new move (not the next step of a drag under way) plays on where it lands unless the trailer was paused.
      if (!target?.drag) {
        resume = !isPaused();
      }
      const mode: SeekMode = held ? 'drag' : resume ? 'play' : 'hold';
      target = { time: to, at: performance.now(), drag: held };
      active.seek(to, mode);
    },
    dispose() {
      window.clearTimeout(timer);
      shared.film = null;
      target = null;
      for (const source of Object.values(sources)) {
        source.dispose();
      }
      still.remove();
      box.classList.remove('tp');
      delete box.dataset.playing;
      delete box.dataset.flicker;
    },
  };
}

/**
 * The site's own trailer files, in one <video> that every film reuses (so once sound is allowed, it stays allowed),
 * starting past any rating card, with the picture cropped out of its black bars.
 */
function fileSource(shared: Shared): Source {
  const container = document.createElement('div');
  container.className = 'tp-video tp-file';
  const frame = document.createElement('div');
  frame.className = 'tp-frame';
  const video = document.createElement('video');
  video.setAttribute('muted', '');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.disablePictureInPicture = true;
  video.disableRemotePlayback = true;
  frame.append(video);
  container.append(frame);

  const listeners = new AbortController();
  const { signal } = listeners;
  // The trailer the video has; events from one the player has since moved on from are ignored.
  let trailer: FileTrailer | null = null;
  const isCurrent = (candidate: FileTrailer | null) => candidate !== null && candidate === trailer && candidate === shared.film?.trailer;
  // Where a drag has got to while the video was still seeking: it goes there next, rather than queueing every step.
  let pending: number | null = null;
  // Whether the browser refused to start the trailer even without sound (iOS in Low Power Mode): a press starts it.
  let blocked = false;

  video.addEventListener('seeked', () => {
    const next = pending;
    pending = null;
    if (next !== null && isCurrent(trailer)) {
      video.currentTime = next;
    }
  }, { signal });
  // The browser's own controls (in full screen) reach back to 0, into the rating card the trailer starts past: a move
  // there goes to the trailer's start instead.
  video.addEventListener('seeking', () => {
    if (isCurrent(trailer) && trailer.start && video.currentTime < trailer.start - 0.05) {
      video.currentTime = trailer.start;
    }
  }, { signal });
  video.addEventListener('playing', () => {
    const playing = trailer;
    blocked = false;
    // The poster gives way once the trailer's first frame is on screen, not before.
    if (typeof video.requestVideoFrameCallback === 'function') {
      video.requestVideoFrameCallback(() => {
        if (isCurrent(playing)) {
          shared.setStatus('playing');
        }
      });
    } else if (isCurrent(playing)) {
      shared.setStatus('playing');
    }
  }, { signal });
  video.addEventListener('ended', () => {
    if (isCurrent(trailer)) {
      shared.events.onEnded?.();
    }
  }, { signal });
  video.addEventListener('error', () => {
    if (isCurrent(trailer)) {
      shared.setStatus('none');
    }
  }, { signal });

  const play = () => {
    const playing = trailer;
    const refused = () => {
      if (isCurrent(playing)) {
        blocked = true;
      }
    };
    video.play().catch((error: DOMException) => {
      if (error.name !== 'NotAllowedError') {
        return;
      }
      if (video.muted) {
        refused();
        return;
      }
      // A browser may refuse sound before the page has been clicked: the trailer then plays muted.
      shared.muted = video.muted = true;
      shared.events.onMuted?.();
      video.play().catch((again: DOMException) => {
        if (again.name === 'NotAllowedError') {
          refused();
        }
      });
    });
  };
  const stop = () => {
    trailer = null;
    pending = null;
    blocked = false;
    if (video.hasAttribute('src')) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
  };

  return {
    container,
    ready: true,
    get paused() {
      return video.paused;
    },
    get blocked() {
      return blocked;
    },
    get video() {
      return trailer ? video : null;
    },
    load() {
      const next = shared.film?.trailer;
      if (next?.kind !== 'file') {
        stop();
        return;
      }
      trailer = next;
      pending = null;
      blocked = false;
      const [width, height] = next.size;
      const [x, y, w, h] = next.crop;
      const fit = { '--ar': w / h, '--x': x / w, '--y': y / h, '--w': width / w, '--h': height / h };
      for (const [name, value] of Object.entries(fit)) {
        frame.style.setProperty(name, value.toFixed(5));
      }
      video.setAttribute('aria-label', `${shared.film.title}: ${next.title}`);
      video.src = next.start ? `${next.file}#t=${next.start}` : next.file;
      video.muted = shared.muted;
      video.volume = VOLUME;
      play();
    },
    play() {
      if (isCurrent(trailer)) {
        blocked = false;
        play();
      }
    },
    pause() {
      video.pause();
    },
    stop,
    setMuted(muted) {
      video.muted = muted;
      if (muted) {
        return;
      }
      video.volume = VOLUME;
      // Sound on is a press, so it can start a trailer the browser wouldn't (iOS in Low Power Mode). One paused on
      // purpose stays paused.
      if (blocked && isCurrent(trailer)) {
        blocked = false;
        play();
      }
    },
    progress() {
      const start = trailer?.start ?? 0;
      const duration = video.duration - start;
      return Number.isFinite(duration) && duration > 0 ? { time: Math.max(0, video.currentTime - start), duration, seekable: trailer?.seekable ?? false } : null;
    },
    seek(time, mode) {
      if (!isCurrent(trailer)) {
        return;
      }
      const at = trailer.start + time;
      if (mode === 'drag') {
        video.pause();
        if (video.seeking) {
          pending = at;
        } else {
          video.currentTime = at;
        }
        return;
      }
      pending = null;
      video.currentTime = at;
      if (mode === 'play') {
        play();
      } else {
        video.pause();
      }
    },
    dispose() {
      listeners.abort();
      stop();
      container.remove();
    },
  };
}

interface YouTubePlayer {
  loadVideoById(options: { videoId: string; startSeconds?: number }): void;
  stopVideo(): void;
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  mute(): void;
  unMute(): void;
  setVolume(volume: number): void;
  getDuration(): number;
  getCurrentTime(): number;
  getVideoData?(): { video_id?: string };
  unloadModule?(module: string): void;
  destroy(): void;
}

interface YouTubeApi {
  Player: new (element: HTMLElement, options: {
    host: string;
    width: string;
    height: string;
    playerVars: Record<string, string | number>;
    events: {
      onReady(): void;
      onStateChange(event: { data: number }): void;
      onError(): void;
    };
  }) => YouTubePlayer;
  PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
}

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let api: Promise<YouTubeApi> | null = null;

/** YouTube's player API, loaded the first time a film needs it. */
function youtube(): Promise<YouTubeApi> {
  api ??= new Promise<YouTubeApi>((resolve, reject) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT);
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => {
      script.remove();
      api = null;
      reject(new Error('The YouTube player could not be loaded.'));
    };
    document.head.append(script);
  });
  return api;
}

/** Official trailers on YouTube, in its player, for films without a file of the site's own. */
function youtubeSource(shared: Shared): Source {
  const container = document.createElement('div');
  container.className = 'tp-video';
  const mount = document.createElement('div');
  container.append(mount);

  let player: YouTubePlayer | null = null;
  let ready = false;
  let disposed = false;
  /** Whether its trailer is paused, or has ended: from YouTube's last change of state. */
  let stopped = false;
  const current = (): YouTubeTrailer | null => {
    const trailer = shared.film?.trailer;
    return trailer?.kind === 'youtube' ? trailer : null;
  };
  const applyMuted = (muted: boolean) => {
    if (muted) {
      player.mute();
    } else {
      player.unMute();
      player.setVolume(VOLUME * 100);
    }
  };
  const load = () => {
    if (!ready) {
      return;
    }
    const trailer = current();
    if (!trailer) {
      player.stopVideo();
      return;
    }
    // KinoCheck's uploads open with a few seconds of its logo.
    player.loadVideoById({ videoId: trailer.id, startSeconds: trailer.source === 'KinoCheck' ? 5 : 0 });
    applyMuted(shared.muted);
  };

  youtube().then((YT) => {
    if (disposed) {
      return;
    }
    player = new YT.Player(mount, {
      host: 'https://www.youtube-nocookie.com',
      width: '100%',
      height: '100%',
      playerVars: { autoplay: 1, mute: 1, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3, disablekb: 1, fs: 0, cc_load_policy: 0, origin: location.origin },
      events: {
        onReady: () => {
          if (disposed) {
            return;
          }
          ready = true;
          player.mute();
          load();
        },
        onStateChange: (event) => {
          const trailer = current();
          if (disposed || !trailer) {
            return;
          }
          stopped = event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED;
          if (event.data === YT.PlayerState.PLAYING && player.getVideoData?.().video_id === trailer.id) {
            // YouTube turns captions on for muted videos; the screen shows the picture only.
            player.unloadModule?.('captions');
            player.unloadModule?.('cc');
            shared.setStatus('playing');
          }
          if (event.data === YT.PlayerState.ENDED) {
            shared.events.onEnded?.();
          }
        },
        onError: () => {
          if (!disposed && current()) {
            shared.setStatus('none');
          }
        },
      },
    });
  }, () => {
    if (!disposed && current()) {
      shared.setStatus('none');
    }
  });

  return {
    container,
    get ready() {
      return ready;
    },
    get paused() {
      return stopped;
    },
    blocked: false,
    video: null,
    load() {
      stopped = false;
      load();
    },
    play() {
      if (ready && current()) {
        player.playVideo();
      }
    },
    pause() {
      if (ready) {
        player.pauseVideo();
      }
    },
    stop() {
      stopped = false;
      if (ready) {
        player.stopVideo();
      }
    },
    setMuted(muted) {
      if (ready) {
        applyMuted(muted);
      }
    },
    progress() {
      const duration = ready ? player.getDuration() : 0;
      return duration > 0 ? { time: player.getCurrentTime(), duration, seekable: true } : null;
    },
    seek(time, mode) {
      if (!ready || !current()) {
        return;
      }
      // In a drag YouTube moves within what it has loaded; otherwise it loads from there, and plays on unless paused.
      if (mode === 'drag') {
        player.pauseVideo();
        player.seekTo(time, false);
        return;
      }
      player.seekTo(time, true);
      if (mode === 'play') {
        player.playVideo();
      } else {
        player.pauseVideo();
      }
    },
    dispose() {
      disposed = true;
      ready = false;
      player?.destroy();
      player = null;
      container.remove();
    },
  };
}
