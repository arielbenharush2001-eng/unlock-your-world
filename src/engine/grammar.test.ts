import { describe, it, expect } from 'vitest';
import { checkStatement, checkAnswer, sameSentence, sentence, groupSentence } from './grammar';
import '../data/characters';

const ok = (s: string, e = {}) => expect(checkStatement(s, e).ok, s).toBe(true);
const bad = (s: string, e = {}) => expect(checkStatement(s, e).ok, s).toBe(false);

describe('statements', () => {
  it('accepts correct sentences, any capitals/punctuation', () => {
    ok('I can swim.'); ok('i can swim'); ok("I can't cook!"); ok('I cannot cook'); ok('I cant cook');
    ok('I like music.'); ok('I like swimming'); ok('I like to swim'); ok("I don't like running."); ok('I do not like running');
    ok('I like playing video games'); ok('I like video games'); ok('I can play basketball'); ok('I like movies and music');
    ok("I like singing, but I can't sing.", { combined: true });
    ok("I can swim but I don't like swimming", { combined: true });
    ok('I like basketball, and I can play basketball.', { combined: true });
    ok("I can swim but don't like swimming", { combined: true });
    ok('I like pizza'); // free vocabulary allowed when no activity is required
    ok('I can’t dance');
  });
  it('rejects grammar mistakes with a helpful message', () => {
    bad('I can swimming'); bad('I like swim'); bad('I likes music'); bad("I doesn't like music");
    bad('I am swim'); bad('I can to swim'); bad('swim'); bad("I don't likes music");
    const r = checkStatement('I can swimming');
    expect(!r.ok && r.msg).toContain('can');
  });
  it('checks meaning when required', () => {
    ok('I like music', { kind: 'like' });
    bad("I don't like music", { kind: 'like' });
    bad('I like music', { combined: true });
    ok('I can draw', { kind: 'can', id: 'draw' });
    bad('I can swim', { kind: 'can', id: 'draw' });
  });
  it('third person with names', () => {
    ok('Maya can swim', { subject: 'Maya', id: 'swim' });
    ok('Maya likes swimming', { subject: 'Maya', id: 'swim' });
    ok("Maya doesn't like cooking", { subject: 'Maya' });
    ok('Maya can cook and likes cooking', { subject: 'Maya', id: 'cook' });
    ok('She can swim', { subject: 'Maya', id: 'swim' });
    bad('Maya like swimming', { subject: 'Maya', id: 'swim' });
    bad("Maya don't like swimming", { subject: 'Maya', id: 'swim' });
    bad('I can swim', { subject: 'Maya', id: 'swim' });
  });
});

describe('short answers', () => {
  it('can questions', () => {
    expect(checkAnswer('Yes, I can.', 'can').ok).toBe(true);
    expect(checkAnswer("no i can't", 'can').ok).toBe(true);
    expect(checkAnswer('No, I cannot', 'can').ok).toBe(true);
    expect(checkAnswer('Yes, I can swim.', 'can', 'swim').ok).toBe(true);
    expect(checkAnswer('I can swim', 'can', 'swim').ok).toBe(true);
    expect(checkAnswer('Yes, I do.', 'can').ok).toBe(false);
    expect(checkAnswer("Yes, I can't.", 'can').ok).toBe(false);
    expect(checkAnswer('yes', 'can').ok).toBe(false);
  });
  it('like questions', () => {
    expect(checkAnswer('Yes, I do.', 'like').ok).toBe(true);
    expect(checkAnswer("No, I don't", 'like').ok).toBe(true);
    expect(checkAnswer("No, I don't like movies.", 'like', 'movies').ok).toBe(true);
    expect(checkAnswer('Yes, I like movies', 'like', 'movies').ok).toBe(true);
    expect(checkAnswer('Yes, I can.', 'like').ok).toBe(false);
    expect(checkAnswer("No, I do.", 'like').ok).toBe(false);
  });
});

describe('sentence makers', () => {
  it('produce correct English', () => {
    expect(sentence('like', 'games')).toBe('I like video games.');
    expect(sentence('dontlike', 'cook', 'Maya')).toBe("Maya doesn't like cooking.");
    expect(sentence('can', 'music')).toBe('I can listen to music.');
    expect(groupSentence('like', ['music', 'games', 'movies'])).toBe('I like music, video games and movies.');
    expect(sameSentence("I like singing, but I can't sing.", "i like singing but i can't sing")).toBe(true);
  });
});

describe('lists', () => {
  it('uses "or" in negative lists', () => {
    expect(groupSentence('cant', ['sing', 'swim'])).toBe("I can't sing or swim.");
    expect(groupSentence('dontlike', ['cook', 'run', 'dance'])).toBe("I don't like cooking, running or dancing.");
  });
});
