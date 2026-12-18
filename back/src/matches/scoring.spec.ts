import { describe, expect, it } from 'vitest';
import { canSubmitPrediction, outcomeOf, scorePrediction } from './scoring.js';

describe('Règles de points', () => {
  describe('R1 — un score exact rapporte 3 points', () => {
    it('accorde 3 points pour 2-1 pronostiqué et 2-1 final', () => {
      expect(scorePrediction({ home: 2, away: 1 }, { home: 2, away: 1 }).points).toBe(3);
    });

    it('accorde 3 points pour un 0-0 exact', () => {
      const result = scorePrediction({ home: 0, away: 0 }, { home: 0, away: 0 });
      expect(result.points).toBe(3);
      expect(result.exact).toBe(true);
    });

    it('accorde 3 points même quand le score exact est une victoire extérieure', () => {
      expect(scorePrediction({ home: 1, away: 3 }, { home: 1, away: 3 }).points).toBe(3);
    });
  });

  describe('R2 — la bonne issue sans le score exact rapporte 1 point', () => {
    it('accorde 1 point pour une victoire à domicile bien devinée (3-0 pour 2-1)', () => {
      const result = scorePrediction({ home: 2, away: 1 }, { home: 3, away: 0 });
      expect(result.points).toBe(1);
      expect(result.correctOutcome).toBe(true);
      expect(result.exact).toBe(false);
    });

    it('accorde 1 point pour un nul bien deviné (2-2 pour 1-1)', () => {
      expect(scorePrediction({ home: 1, away: 1 }, { home: 2, away: 2 }).points).toBe(1);
    });

    it('accorde 1 point pour une victoire extérieure bien devinée (1-3 pour 0-2)', () => {
      expect(scorePrediction({ home: 0, away: 2 }, { home: 1, away: 3 }).points).toBe(1);
    });
  });

  describe('R3 — une mauvaise issue rapporte 0 point', () => {
    it("n'accorde rien quand le pronostic inverse le résultat (2-1 pour 1-2)", () => {
      const result = scorePrediction({ home: 2, away: 1 }, { home: 1, away: 2 });
      expect(result.points).toBe(0);
      expect(result.correctOutcome).toBe(false);
    });

    it("n'accorde rien quand un nul est pronostiqué sur une victoire", () => {
      expect(scorePrediction({ home: 0, away: 0 }, { home: 1, away: 0 }).points).toBe(0);
    });

    it("n'accorde rien quand une victoire est pronostiquée sur un nul", () => {
      expect(scorePrediction({ home: 1, away: 1 }, { home: 2, away: 0 }).points).toBe(0);
    });
  });

  describe('R4 — canSubmitPrediction : strictement avant le coup d’envoi', () => {
    it('accepte un pronostic une seconde avant le coup d’envoi', () => {
      expect(canSubmitPrediction('2026-12-05T20:00:00Z', '2026-12-05T19:59:59Z')).toBe(true);
    });

    it('refuse un pronostic pile à l’instant du coup d’envoi', () => {
      expect(canSubmitPrediction('2026-12-05T20:00:00Z', '2026-12-05T20:00:00Z')).toBe(false);
    });

    it('refuse un pronostic après le coup d’envoi', () => {
      expect(canSubmitPrediction('2026-12-05T20:00:00Z', '2026-12-05T20:00:01Z')).toBe(false);
    });

    it('compare des instants absolus : 21:00+01:00 et 20:00Z sont le même instant', () => {
      expect(canSubmitPrediction('2026-12-05T21:00:00+01:00', '2026-12-05T20:00:00Z')).toBe(false);
      expect(canSubmitPrediction('2026-12-05T21:00:00+01:00', '2026-12-05T20:00:01+02:00')).toBe(true);
    });

    it('accepte des dates passées en objets Date', () => {
      expect(
        canSubmitPrediction(new Date('2026-12-05T20:00:00Z'), new Date('2026-12-05T19:00:00Z')),
      ).toBe(true);
    });
  });

  describe('outcomeOf', () => {
    it('classe correctement les trois issues', () => {
      expect(outcomeOf({ home: 2, away: 0 })).toBe('home');
      expect(outcomeOf({ home: 1, away: 1 })).toBe('draw');
      expect(outcomeOf({ home: 0, away: 3 })).toBe('away');
    });
  });
});
