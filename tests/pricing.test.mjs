import assert from 'node:assert/strict';
import test from 'node:test';
import { defaultState, estimate, features, kinds, presets, readEstimateHash } from '../src/price/pricing.ts';

const share = value => '#s=' + btoa(encodeURIComponent(JSON.stringify(value)));

test('shared presets keep their prices, materials and feature selections', () => {
  for (const preset of presets) {
    const state = { ...defaultState, ...preset.state, extras: { ...defaultState.extras, logo: 'new' } };
    const restored = readEstimateHash(share(state));
    assert.deepEqual(estimate(restored), estimate(state));
    assert.deepEqual(new Set(restored.feats), new Set(state.feats));
    assert.deepEqual(restored.extras, state.extras);
  }
});

test('invalid and oversized links restore usable defaults', () => {
  for (const hash of ['#calc', '#s=%', '#s=' + 'a'.repeat(4096), share(null),
    share({ design: 'unknown', extras: null, feats: {}, pages: '3', unexpected: true })]) {
    assert.deepEqual(readEstimateHash(hash), defaultState);
  }
});

test('shared estimates obey the same bounds and options as the form', () => {
  for (const kind of kinds) {
    const state = readEstimateHash(share({ kind: kind.id, pages: 1000, feats: ['tg', 'tg', '?'] }));
    assert.equal(state.pages, kind.maxPages);
    assert.deepEqual(state.feats, ['tg']);
    assert.equal(readEstimateHash(share({ kind: kind.id, pages: -1 })).pages, 1);
    const full = { ...state, feats: features.map(f => f.id) };
    assert.deepEqual(readEstimateHash(share(full)), full);
  }
});
