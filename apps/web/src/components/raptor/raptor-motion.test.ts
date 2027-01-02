import { afterEach, describe, expect, mock, test } from 'bun:test';
import { downloadFile } from './model-download';
import { fitPortrait } from './portrait-fit';
import { CHAPTER_HOLD, storyPosition, type Stop } from './story-position';
import { holdTurn, releaseTurn, settleTurn } from './turntable';
import { live } from './viewer-state';

const FRAME = 0.016;
const LAST = 10;
const STOPS: Stop[] = Array.from({ length: LAST + 1 }, (_, index) => ({
  top: index * 1000,
  height: index < LAST ? 1000 : 6000,
}));

describe('storyPosition', () => {
  test('moves evenly and never backward while the page scrolls down', () => {
    let previous = 0;
    for (let offset = 0; offset < 16_000; offset += 10) {
      const position = storyPosition(offset, STOPS);
      expect(position).toBeGreaterThanOrEqual(previous);
      // The last picture stands still already where its chapter starts.
      const most = offset === LAST * 1000 ? CHAPTER_HOLD / 2 + 0.01 : 0.02;
      expect(position - previous).toBeLessThan(most);
      previous = position;
    }
    expect(previous).toBe(LAST);
  });

  test('shows the picture of a chapter at the start of that chapter', () => {
    for (const [index, { top }] of STOPS.entries()) {
      const distance = Math.abs(storyPosition(top, STOPS) - index);
      expect(distance).toBeLessThanOrEqual(CHAPTER_HOLD / 2 + 1e-9);
    }
  });
});

describe('the turntable', () => {
  test.each([
    [190, 0],
    [-540, 300],
    [45, -900],
    [720, 0],
  ])('swings home the short way from %d degrees', (degrees, speed) => {
    holdTurn(degrees);
    expect(settleTurn(FRAME, false)).toBe(false);
    live.turn.azSpeed = speed;
    releaseTurn();
    expect(Math.abs(live.turn.az)).toBeLessThanOrEqual(180);
    let frames = 0;
    while (settleTurn(FRAME, false)) expect((frames += 1)).toBeLessThan(250);
    expect(live.turn.az).toBe(0);
  });

  test('goes home at once under reduced motion', () => {
    holdTurn(90);
    releaseTurn();
    settleTurn(FRAME, true);
    expect(live.turn.az).toBe(0);
  });
});

describe('fitPortrait', () => {
  test('keeps the shot as it is where the text leaves the usual room', () => {
    const { y, distance } = fitPortrait(900, 0, [{ top: 600, right: 390 }]);
    expect(distance).toBe(1);
    expect(y).toBeCloseTo(297);
  });

  test('steps back and moves up where long text leaves little room', () => {
    const { y, distance } = fitPortrait(620, 0, [{ top: 260, right: 390 }]);
    expect(distance).toBeGreaterThan(1.2);
    expect(y).toBeLessThan(0.33 * 620);
  });
});

describe('downloadFile', () => {
  const realFetch = globalThis.fetch;
  Object.assign(globalThis, { window: globalThis });

  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  function serve(...answers: (() => Response)[]) {
    const fetchMock = mock(async () => {
      const answer = answers[Math.min(fetchMock.mock.calls.length, answers.length) - 1];
      return answer();
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    return fetchMock;
  }

  function dropped(): Response {
    throw new TypeError('Load failed');
  }

  test('tries again after a dropped connection', async () => {
    const fetchMock = serve(dropped, dropped, () => new Response('engine'));
    const data = await downloadFile('/engine.glb', undefined, undefined, [1, 1, 1]);
    expect(new TextDecoder().decode(data)).toBe('engine');
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  test('gives up after the last pause, with the reason', async () => {
    const fetchMock = serve(dropped);
    expect(downloadFile('/engine.glb', undefined, undefined, [1, 1])).rejects.toThrow(
      'Load failed',
    );
    await Bun.sleep(30);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  test('does not ask again for a file that is not there', async () => {
    const fetchMock = serve(() => new Response('', { status: 404 }));
    expect(downloadFile('/gone.glb', undefined, undefined, [1, 1])).rejects.toThrow('HTTP 404');
    await Bun.sleep(30);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
