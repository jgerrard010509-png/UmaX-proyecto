/**
 * Shared Type Definitions for Individual Umamusume Relationship Profiles.
 */

import type { DimensionModifiers } from './relationshipDimensions.js';

export type BoundaryResponseStyle =
  | 'shy_firm'
  | 'direct_confident'
  | 'disappointed_serious'
  | 'uncomfortable_cheerful'
  | 'cold_regal'
  | 'protective_stern'
  | 'sharp_defensive';

export interface CharacterRelationshipProfile {
  charId: string;
  name: string;
  canonTraits: string;
  socialPreferences: string;
  communicationStyle: string;
  emotionalOpenness: 'guarded' | 'selective' | 'balanced' | 'open' | 'expressive';
  trustTendency: string;
  affectionTendency: string;
  romanticTendency: string;
  jealousyTendency: string;
  comfortAndAttachment: string;
  admirationAndRespectTriggers: string;
  longingBehavior: string;
  devotionTendency: string;
  preferredInteractions: string;
  dislikedInteractions: string;
  emotionalVulnerabilities: string;
  personalBoundaries: string;
  boundaryStyle: BoundaryResponseStyle;
  modifiers: DimensionModifiers;
  canonNote: string; // Separates verified canon traits from behavioral simulation interpretation
  dataSourceStatus: 'researched' | 'canon-derived-detailed';
}
