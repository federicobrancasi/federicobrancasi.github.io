/** Wheel events further apart than this belong to separate gestures. */
export const GESTURE_GAP_MS = 140;
/** Smaller movements (in pixels) are noise, such as a finger resting on the trackpad. */
const MIN_DELTA = 3;
/** Events at most this far apart form one continuous stream: a moving finger or its momentum. */
const STREAM_INTERVAL_MS = 34;
const FRAME_MS = 1000 / 60;
/**
 * Speed is distance over time across this many events. Browsers merge a varying number of trackpad
 * reports into each wheel event, which makes single events uneven, but not the distance per time.
 */
const SPEED_WINDOW = 4;
/** A gesture counts as slowing down once it drops below this fraction of its fastest movement. */
const SLOWDOWN_RATIO = 0.5;
/** A slowed-down stream that speeds up by this much again is a new swipe. */
const SPEEDUP_RATIO = 2;
const SPEEDUP_MIN_PX = 6;
/** How far (in pixels) a gesture must travel before it moves a badge: a deliberate swipe, not a touch. */
const MIN_TRAVEL_PX = 90;
/** After a step, another in the same direction waits this long, so a badge can drop in before the next one. */
const COOLDOWN_MS = 700;
const LINE_HEIGHT_PX = 16;
const DELTA_LINE = 1;
const DELTA_PAGE = 2;

export type WheelIntentEvent = Pick<WheelEvent, 'deltaY' | 'deltaMode' | 'timeStamp'>;

/**
 * Turns a stream of wheel events into discrete scroll intents: for each event it returns 1 (down),
 * -1 (up) or 0 (no new intent).
 *
 * Trackpads keep sending decaying "momentum" events for a second or more after a swipe. Waiting for them
 * to stop made the page ignore a quick second swipe, so a new intent is recognized as soon as the user
 * scrolls after a pause, changes direction, or speeds up again after the previous swipe slowed down.
 * Notched mouse wheels produce an intent per burst of notches. Either way an intent needs a deliberate movement
 * (MIN_TRAVEL_PX), and one in the same direction as the last waits COOLDOWN_MS, so each badge is seen dropping in.
 */
export function createWheelIntent(): (event: WheelIntentEvent) => number {
  let lastTime = -Infinity;
  let direction = 0;
  // Whether the current gesture already produced an intent.
  let stepped = false;
  // Recent events of the current gesture, oldest first.
  let times: number[] = [];
  let distances: number[] = [];
  let peak = 0;
  let slowedDown = false;
  let slowest = Infinity;
  // Distance travelled since the gesture began (or since it sped up again), towards MIN_TRAVEL_PX.
  let travel = 0;
  let lastStepTime = -Infinity;
  let lastStepDirection = 0;
  /** A step, unless the last one in the same direction was too recent. */
  const step = (sign: number, time: number) => {
    if (sign === lastStepDirection && time - lastStepTime < COOLDOWN_MS) {
      return 0;
    }
    lastStepTime = time;
    lastStepDirection = sign;
    return sign;
  };

  return (event) => {
    const delta =
      event.deltaMode === DELTA_LINE
        ? event.deltaY * LINE_HEIGHT_PX
        : event.deltaMode === DELTA_PAGE
          ? event.deltaY * window.innerHeight
          : event.deltaY;
    const magnitude = Math.abs(delta);
    const sign = Math.sign(delta);
    const interval = event.timeStamp - lastTime;
    lastTime = event.timeStamp;
    const significant = magnitude >= MIN_DELTA;

    if (interval > GESTURE_GAP_MS || (significant && sign !== direction)) {
      stepped = false;
      times = [];
      distances = [];
      travel = 0;
      direction = significant ? sign : direction;
    }
    travel += magnitude;
    times.push(event.timeStamp);
    distances.push(magnitude);
    if (times.length > SPEED_WINDOW + 1) {
      times.shift();
      distances.shift();
    }
    // Pixels per frame. The first event of a gesture has no interval yet and counts as one frame.
    const elapsed = times.length > 1 ? times[times.length - 1] - times[0] : FRAME_MS;
    const moved = distances.slice(times.length > 1 ? 1 : 0).reduce((sum, value) => sum + value, 0);
    const speed = (moved / Math.max(elapsed, 1)) * FRAME_MS;

    if (!stepped) {
      if (!significant || travel < MIN_TRAVEL_PX) {
        return 0;
      }
      direction = sign;
      stepped = true;
      peak = speed;
      slowedDown = false;
      return step(sign, event.timeStamp);
    }

    if (!slowedDown) {
      peak = Math.max(peak, speed);
      if (speed < peak * SLOWDOWN_RATIO) {
        slowedDown = true;
        slowest = speed;
      }
      return 0;
    }
    slowest = Math.min(slowest, speed);
    const speedingUp = speed > Math.max(slowest * SPEEDUP_RATIO, slowest + SPEEDUP_MIN_PX);
    if (significant && speedingUp && interval <= STREAM_INTERVAL_MS) {
      // A new swipe within the momentum: it too has to travel before it counts.
      peak = speed;
      slowedDown = false;
      stepped = false;
      travel = magnitude;
      return 0;
    }
    return 0;
  };
}
