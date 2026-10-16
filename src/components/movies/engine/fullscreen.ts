/**
 * Full screen for a film's trailer, as each browser allows it:
 * - a trailer file goes full screen in the browser's own player, controls and all (on an iPhone, Apple's player);
 * - a YouTube trailer's screen goes full screen with the page's controls on it;
 * - where the screen can't (an iPhone allows only videos), it fills the window instead.
 * Nothing locks the orientation: the phone's own auto-rotate turns the picture when the phone turns.
 */

/** The prefixed Fullscreen API that Safari still has where the standard one is missing. */
type PrefixedDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?(): void;
};
type PrefixedElement = HTMLElement & {
  webkitRequestFullscreen?(): void;
};
/** An iPhone's video: it can't go full screen as an element, only in Apple's player. */
type AppleVideo = HTMLVideoElement & {
  webkitEnterFullscreen?(): void;
  webkitExitFullscreen?(): void;
  readonly webkitDisplayingFullscreen?: boolean;
};

export interface FullScreen {
  /** Whether the trailer is full screen, in any of the three ways. */
  readonly on: boolean;
  /** Whether it fills the window, the way without the Fullscreen API. */
  readonly filling: boolean;
  /** When full screen was last left (performance.now()), so the Esc that left it doesn't do more. */
  readonly leftAt: number;
  toggle(): void;
  exit(): void;
  /** Whether `element` is in sight: inside what's full screen while something is, anywhere otherwise. */
  holds(element: Element): boolean;
  /** Leaves full screen once the trailer's video it had has gone (another film plays from YouTube, say). */
  check(): void;
}

export interface FullScreenOptions {
  root: HTMLElement;
  /** The trailer's screen, which goes full screen for a YouTube trailer. */
  screen: HTMLElement;
  /** The trailer file's video, while one plays. */
  video(): HTMLVideoElement | null;
  /** Full screen has come or gone. */
  onChange(on: boolean): void;
  signal: AbortSignal;
}

const fullscreenElement = (): Element | null => document.fullscreenElement ?? (document as PrefixedDocument).webkitFullscreenElement ?? null;

/** Asks for `element` to go full screen: false if this browser can't put it there. `refused` runs if it says no. */
function request(element: HTMLElement, refused: () => void): boolean {
  if (element.requestFullscreen) {
    element.requestFullscreen({ navigationUI: 'hide' }).catch(refused);
    return true;
  }
  const prefixed = element as PrefixedElement;
  if (prefixed.webkitRequestFullscreen) {
    prefixed.webkitRequestFullscreen();
    return true;
  }
  return false;
}

export function createFullScreen({ root, screen, video, onChange, signal }: FullScreenOptions): FullScreen {
  /** The video that went full screen in the browser's (or Apple's) player, while it's there. */
  let shown: AppleVideo | null = null;
  let filling = false;
  let leftAt = 0;
  let was = false;

  const isOn = () => {
    const element = fullscreenElement();
    return filling || (element !== null && (element === screen || element === shown)) || Boolean(shown?.webkitDisplayingFullscreen);
  };
  const changed = () => {
    const on = isOn();
    if (!on && shown) {
      // Back on the page the video has no controls of its own: the page's are on it.
      shown.controls = false;
      shown = null;
    }
    if (on !== was) {
      was = on;
      if (!on) {
        leftAt = performance.now();
      }
      onChange(on);
    }
  };
  document.addEventListener('fullscreenchange', changed, { signal });
  document.addEventListener('webkitfullscreenchange', changed, { signal });

  const fill = (on: boolean) => {
    filling = on;
    root.toggleAttribute('data-filling', on);
    changed();
  };

  const enter = () => {
    const file = video() as AppleVideo | null;
    if (file) {
      shown = file;
      // In the browser's own player the video shows its own controls.
      file.controls = true;
      const refused = () => {
        if (shown === file && fullscreenElement() !== file) {
          file.controls = false;
          shown = null;
        }
      };
      if (request(file, refused)) {
        return;
      }
      file.controls = false;
      if (file.webkitEnterFullscreen) {
        file.addEventListener('webkitbeginfullscreen', changed, { once: true, signal });
        file.addEventListener('webkitendfullscreen', changed, { once: true, signal });
        file.webkitEnterFullscreen();
        return;
      }
      shown = null;
    }
    if (!request(screen, () => fill(true))) {
      fill(true);
    }
  };

  const exit = () => {
    if (filling) {
      fill(false);
    }
    if (fullscreenElement()) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => undefined);
      } else {
        (document as PrefixedDocument).webkitExitFullscreen?.();
      }
    }
    if (shown?.webkitDisplayingFullscreen) {
      shown.webkitExitFullscreen?.();
    }
  };

  return {
    get on() {
      return isOn();
    },
    get filling() {
      return filling;
    },
    get leftAt() {
      return leftAt;
    },
    toggle() {
      if (isOn()) {
        exit();
      } else {
        enter();
      }
    },
    exit,
    holds(element) {
      const top = fullscreenElement();
      if (top) {
        return top.contains(element);
      }
      if (shown?.webkitDisplayingFullscreen) {
        return false;
      }
      return !filling || screen.contains(element);
    },
    check() {
      if (shown && shown !== video() && isOn()) {
        exit();
      }
    },
  };
}
