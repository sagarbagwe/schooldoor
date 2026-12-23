import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assess, law } from '../rules.mjs';
const choices = { stage: 'elementary', proof: 'missing', scenario: 'blocked' };
const school = { publisher: 'demo-school', scenario: 'blocked', requiresBirthCertificate: true };
const desk = { publisher: 'demo-help', scenario: 'general' };

test('flags the required field while limiting the claim to age proof', () => {
  const result = assess(choices, school, desk);
  assert.equal(result.kind, 'conflict');
  assert.equal(result.helpVerified, true);
  assert.equal(result.sources.law, law);
  assert.match(law.url, /^https:\/\/www\.dsel-education\.gov\.in\/.+#page=8$/);
  assert.match(result.text, /does not guarantee a particular seat/);
});
test('reports the alternate enquiry route', () => {
  assert.equal(assess({ ...choices, scenario: 'alternate' }, { ...school, scenario: 'alternate', requiresBirthCertificate: false }, desk).kind, 'route');
});
test('does not treat a missing or mismatched snapshot as verified', () => {
  assert.equal(assess(choices, undefined, desk).kind, 'unknown');
  assert.equal(assess(choices, { ...school, scenario: 'alternate' }, desk).kind, 'unknown');
  assert.equal(assess(choices, school, undefined).helpVerified, false);
});
test('declines cases outside the guided check', () => {
  assert.equal(assess({ ...choices, stage: 'other' }, school, desk).kind, 'scope');
  assert.equal(assess({ ...choices, proof: 'available' }, school, desk).kind, 'scope');
});
