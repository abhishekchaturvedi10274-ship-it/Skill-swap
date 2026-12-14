import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialData, STARTING_CREDITS } from '../src/data/seedData.js';
import {
  getMemberBalance,
  getOfferStats,
  bookSession,
  cancelSession,
  completeSession,
  rateSession,
  createSkillOffer,
} from '../src/utils/skillSwapEngine.js';

const HOUR_MS = 60 * 60 * 1000;

test('All seeded members satisfy wallet invariant (balance === 10 + sum of ledger)', () => {
  const now = Date.now();
  const state = createInitialData(now);

  for (const member of state.members) {
    const ledgerSum = state.transactions
      .filter((t) => t.memberId === member.id)
      .reduce((acc, t) => acc + t.amount, 0);
    assert.equal(getMemberBalance(state, member.id), STARTING_CREDITS + ledgerSum);
  }
  assert.equal(getMemberBalance(state, 'aarav'), 10);
});

test('Scenario 1: Book a 3-credit session with 10 credits -> balance becomes 7', () => {
  const now = Date.now();
  const state = createInitialData(now);
  const res = bookSession(state, { learnerId: 'aarav', offerId: 'offer-2', slotId: 'slot-2-b' }, now);
  assert.equal(res.ok, true);
  assert.equal(getMemberBalance(res.state, 'aarav'), 7);
  // Mentor must NOT earn credits at booking time
  assert.equal(getMemberBalance(res.state, 'priya'), getMemberBalance(state, 'priya'));
});

test('Scenario 2: Try booking a 5-credit session with only 4 credits -> blocked', () => {
  const now = Date.now();
  let state = createInitialData(now);
  // Spend 3 + 3 = 6 credits so Aarav has 4 credits left
  state = bookSession(state, { learnerId: 'aarav', offerId: 'offer-2', slotId: 'slot-2-b' }, now).state;
  state = bookSession(state, { learnerId: 'aarav', offerId: 'offer-8', slotId: 'slot-8-c' }, now).state;
  assert.equal(getMemberBalance(state, 'aarav'), 4);

  // Try booking 5-credit offer-10
  const blocked = bookSession(state, { learnerId: 'aarav', offerId: 'offer-10', slotId: 'slot-10-a' }, now);
  assert.equal(blocked.ok, false);
  assert.match(blocked.error, /Insufficient credits/i);
});

test('Scenario 3: Try booking your own offer -> blocked', () => {
  const now = Date.now();
  const state = createInitialData(now);
  const blocked = bookSession(state, { learnerId: 'aarav', offerId: 'offer-1', slotId: 'slot-1-a' }, now);
  assert.equal(blocked.ok, false);
  assert.match(blocked.error, /own skill offer/i);
});

test('Scenario 4: Try booking an already taken slot -> blocked', () => {
  const now = Date.now();
  const state = createInitialData(now);
  const blocked = bookSession(state, { learnerId: 'aarav', offerId: 'offer-14', slotId: 'slot-14-a' }, now);
  assert.equal(blocked.ok, false);
  assert.match(blocked.error, /already booked/i);
});

test('Scenario 5: Try booking a fourth active session -> blocked', () => {
  const now = Date.now();
  let state = createInitialData(now);
  state = bookSession(state, { learnerId: 'aarav', offerId: 'offer-7', slotId: 'slot-7-b' }, now).state; // 1 cr
  state = bookSession(state, { learnerId: 'aarav', offerId: 'offer-3', slotId: 'slot-3-b' }, now).state; // 2 cr
  state = bookSession(state, { learnerId: 'aarav', offerId: 'offer-6', slotId: 'slot-6-b' }, now).state; // 2 cr

  const fourth = bookSession(state, { learnerId: 'aarav', offerId: 'offer-2', slotId: 'slot-2-e' }, now);
  assert.equal(fourth.ok, false);
  assert.match(fourth.error, /at most 3 active/i);
});

test('Scenario 6: Try booking overlapping sessions -> second booking is blocked', () => {
  const now = Date.now();
  let state = createInitialData(now);
  // slot-2-c and slot-8-b share day1_4h start time
  const first = bookSession(state, { learnerId: 'aarav', offerId: 'offer-2', slotId: 'slot-2-c' }, now);
  assert.equal(first.ok, true);

  const second = bookSession(first.state, { learnerId: 'aarav', offerId: 'offer-8', slotId: 'slot-8-b' }, now);
  assert.equal(second.ok, false);
  assert.match(second.error, /overlap/i);
});

test('Scenario 7: Cancel 5+ hours before a 3-credit session -> refund 3 credits & release slot', () => {
  const now = Date.now();
  const state = createInitialData(now);
  const booked = bookSession(state, { learnerId: 'aarav', offerId: 'offer-2', slotId: 'slot-2-b' }, now);
  assert.equal(getMemberBalance(booked.state, 'aarav'), 7);

  // slot-2-b is 6 hours in the future
  const cancelled = cancelSession(booked.state, { bookingId: booked.booking.id, actorId: 'aarav' }, now);
  assert.equal(cancelled.ok, true);
  assert.equal(cancelled.refundAmount, 3);
  assert.equal(getMemberBalance(cancelled.state, 'aarav'), 10);

  const slot = cancelled.state.offers.find((o) => o.id === 'offer-2').slots.find((s) => s.id === 'slot-2-b');
  assert.equal(slot.isBooked, false);
});

test('Scenario 8: Cancel 1 hour before a 3-credit session -> refund 1 credit (50% floored)', () => {
  const now = Date.now();
  const state = createInitialData(now);
  // slot-2-a is 70 minutes in the future (< 2 hours)
  const booked = bookSession(state, { learnerId: 'aarav', offerId: 'offer-2', slotId: 'slot-2-a' }, now);
  assert.equal(getMemberBalance(booked.state, 'aarav'), 7);

  const cancelled = cancelSession(booked.state, { bookingId: booked.booking.id, actorId: 'aarav' }, now);
  assert.equal(cancelled.ok, true);
  assert.equal(cancelled.refundAmount, 1);
  assert.equal(getMemberBalance(cancelled.state, 'aarav'), 8);
});

test('Scenario 9: Try cancelling a completed session -> blocked', () => {
  const now = Date.now();
  const state = createInitialData(now);
  const blocked = cancelSession(state, { bookingId: 'SS-0991', actorId: 'priya' }, now);
  assert.equal(blocked.ok, false);
  assert.match(blocked.error, /already Completed/i);
});

test('Scenario 10: Try completing a session before its start time -> blocked', () => {
  const now = Date.now();
  const state = createInitialData(now);
  // SS-1002 starts in +2 days for mentor Priya
  const blocked = completeSession(state, { bookingId: 'SS-1002', mentorId: 'priya' }, now);
  assert.equal(blocked.ok, false);
  assert.match(blocked.error, /before its scheduled start time/i);
});

test('Scenario 11: Complete a session after its start time -> mentor earns credits', () => {
  const now = Date.now();
  const state = createInitialData(now);
  const beforeBalance = getMemberBalance(state, 'aarav');
  // SS-1001 started 2 hours ago, 3 credits, mentor is Aarav
  const completed = completeSession(state, { bookingId: 'SS-1001', mentorId: 'aarav' }, now);
  assert.equal(completed.ok, true);
  assert.equal(getMemberBalance(completed.state, 'aarav'), beforeBalance + 3);
});

test('Scenario 12: Try rating the same session twice -> second rating blocked & average updates immediately', () => {
  const now = Date.now();
  const state = createInitialData(now);
  // Complete SS-1001 first, then Ananya rates offer-1 (which had 0 ratings)
  const completed = completeSession(state, { bookingId: 'SS-1001', mentorId: 'aarav' }, now).state;
  const firstRate = rateSession(completed, { bookingId: 'SS-1001', learnerId: 'ananya', score: 5 }, now + 1000);
  assert.equal(firstRate.ok, true);
  assert.equal(getOfferStats(firstRate.state, 'offer-1', now).averageRating, 5);

  const secondRate = rateSession(firstRate.state, { bookingId: 'SS-1001', learnerId: 'ananya', score: 2 }, now + 2000);
  assert.equal(secondRate.ok, false);
  assert.match(secondRate.error, /already rated/i);
});

test('Scenario 13: Create an offer without a time slot -> rejected', () => {
  const now = Date.now();
  const state = createInitialData(now);
  const rejected = createSkillOffer(
    state,
    {
      mentorId: 'aarav',
      title: 'Docker Basics',
      category: 'Web Development',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      slots: [],
    },
    now
  );
  assert.equal(rejected.ok, false);
  assert.match(rejected.error, /at least one future time slot/i);
});

test('Valid offer creation succeeds and publishes future slot', () => {
  const now = Date.now();
  const state = createInitialData(now);
  const created = createSkillOffer(
    state,
    {
      mentorId: 'aarav',
      title: 'Docker Basics',
      category: 'Web Development',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      slots: [new Date(now + 4 * HOUR_MS).toISOString()],
    },
    now
  );
  assert.equal(created.ok, true);
  assert.equal(created.state.offers.length, state.offers.length + 1);
});
