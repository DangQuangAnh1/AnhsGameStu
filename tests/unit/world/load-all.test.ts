// Vitest: loadAll() schema checks and errors for story world-asset-loading/001.
// No real I/O: the reader is an in-memory map.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoadError, loadAll, type DataReader } from '../../../src/game/data/load-all';

const entry = (value: number) => ({ value, min: 0, max: 10, step: 1 });
const REQUIRED = {
  base_walk_speed: entry(1.6),
  camera_height: entry(0.45),
  interact_radius: entry(1.6),
  dog_radius: entry(0.25),
  stick_deadzone: entry(0.15),
};

const goodFiles = (): Record<string, string> => ({
  'data/story.json': JSON.stringify({ scenes: [{ id: 'park' }, { id: 'home' }] }),
  'data/config.json': JSON.stringify({ seed: 5, ...REQUIRED }),
  'data/scenes/park.json': JSON.stringify({ id: 'park', objects: [{ asset: 'tree' }] }),
  'data/scenes/home.json': JSON.stringify({ id: 'home', objects: [] }),
});

const readerOf = (files: Record<string, string>): DataReader => async (path) => {
  const text = files[path];
  if (text === undefined) throw new Error('404');
  return text;
};

async function errorOf(files: Record<string, string>): Promise<LoadError> {
  try {
    await loadAll(readerOf(files));
  } catch (e) {
    expect(e).toBeInstanceOf(LoadError);
    return e as LoadError;
  }
  throw new Error('loadAll did not throw');
}

afterEach(() => vi.useRealTimers());

describe('loadAll', () => {
  it('returns story, every scene layout and config for valid files', async () => {
    const data = await loadAll(readerOf(goodFiles()));
    expect(data.story.scenes.map((s) => s.id)).toEqual(['park', 'home']);
    expect(Object.keys(data.scenes)).toEqual(['park', 'home']);
    expect(data.scenes.park.objects).toHaveLength(1);
    expect(data.config.seed).toBe(5);
    expect(data.warnings).toEqual([]);
  });

  it('reads from a custom baseDir', async () => {
    const files = Object.fromEntries(Object.entries(goodFiles()).map(([k, v]) => [k.replace('data/', 'x/'), v]));
    const data = await loadAll(readerOf(files), { baseDir: 'x' });
    expect(data.config.seed).toBe(5);
  });

  it('names story.json when its JSON is broken', async () => {
    const err = await errorOf({ ...goodFiles(), 'data/story.json': '{ not json' });
    expect(err.file).toBe('data/story.json');
    expect(err.message).toContain('data/story.json');
  });

  it('names story.json when scenes is not an array', async () => {
    const err = await errorOf({ ...goodFiles(), 'data/story.json': '{"scenes": 3}' });
    expect(err.file).toBe('data/story.json');
  });

  it('names story.json for a scene without an id or with a duplicate id', async () => {
    const noId = await errorOf({ ...goodFiles(), 'data/story.json': '{"scenes":[{}]}' });
    const dup = await errorOf({ ...goodFiles(), 'data/story.json': '{"scenes":[{"id":"a"},{"id":"a"}]}' });
    expect(noId.file).toBe('data/story.json');
    expect(dup.file).toBe('data/story.json');
  });

  it('rejects a scene id that could escape the scenes folder', async () => {
    const err = await errorOf({ ...goodFiles(), 'data/story.json': '{"scenes":[{"id":"../x"}]}' });
    expect(err.file).toBe('data/story.json');
  });

  it('names config.json when it is not an object or seed is not a number', async () => {
    const arr = await errorOf({ ...goodFiles(), 'data/config.json': '[]' });
    const bad = await errorOf({ ...goodFiles(), 'data/config.json': JSON.stringify({ seed: 'x', ...REQUIRED }) });
    expect(arr.file).toBe('data/config.json');
    expect(bad.file).toBe('data/config.json');
  });

  it('names config.json when a required tuning key is missing', async () => {
    const { camera_height: _drop, ...rest } = REQUIRED;
    const err = await errorOf({ ...goodFiles(), 'data/config.json': JSON.stringify({ seed: 5, ...rest }) });
    expect(err.file).toBe('data/config.json');
    expect(err.reason).toContain('camera_height');
  });

  it('names the scene file when its JSON is broken', async () => {
    const err = await errorOf({ ...goodFiles(), 'data/scenes/park.json': '}' });
    expect(err.file).toBe('data/scenes/park.json');
  });

  it('names the scene file when it is missing', async () => {
    const files = goodFiles();
    delete files['data/scenes/home.json'];
    const err = await errorOf(files);
    expect(err.file).toBe('data/scenes/home.json');
  });

  it('names the scene file when its id does not match or objects is not an array', async () => {
    const wrongId = await errorOf({ ...goodFiles(), 'data/scenes/park.json': '{"id":"zzz","objects":[]}' });
    const badObjects = await errorOf({ ...goodFiles(), 'data/scenes/park.json': '{"id":"park","objects":1}' });
    expect(wrongId.file).toBe('data/scenes/park.json');
    expect(badObjects.file).toBe('data/scenes/park.json');
  });

  it('falls back to defaults with a warning for missing optional fields', async () => {
    const files = {
      ...goodFiles(),
      'data/config.json': JSON.stringify(REQUIRED),
      'data/scenes/park.json': '{"id":"park"}',
    };
    const data = await loadAll(readerOf(files));
    expect(data.config.seed).toBe(1);
    expect(data.scenes.park.objects).toEqual([]);
    expect(data.warnings).toHaveLength(2);
    expect(data.warnings.join('\n')).toContain('data/config.json');
    expect(data.warnings.join('\n')).toContain('data/scenes/park.json');
  });

  it('fails with the file name instead of hanging when a read never answers', async () => {
    vi.useFakeTimers();
    const hang: DataReader = (path) =>
      path === 'data/config.json' ? new Promise<string>(() => {}) : readerOf(goodFiles())(path);
    const result = loadAll(hang, { timeoutMs: 50 }).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(50);
    const err = (await result) as LoadError;
    expect(err).toBeInstanceOf(LoadError);
    expect(err.file).toBe('data/config.json');
  });

  it('can be retried after a failure', async () => {
    const files = { ...goodFiles(), 'data/scenes/park.json': '}' };
    const reader = readerOf(files);
    await expect(loadAll(reader)).rejects.toBeInstanceOf(LoadError);
    files['data/scenes/park.json'] = goodFiles()['data/scenes/park.json'];
    await expect(loadAll(reader)).resolves.toBeDefined();
  });
});
