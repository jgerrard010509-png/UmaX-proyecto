/**
 * Expanded Tracen Academy & General Persona Role Definitions.
 *
 * Critical Distinction:
 *   - ONLY the exact 'Tracen Trainer' role (enablesTrainerSystem: true) unlocks
 *     Umamusume scouting, Training Roster, Training stats, Infirmary, Recreation,
 *     and Race-Day management.
 *   - Unrelated trainer roles (e.g. 'Independent Trainer', 'Track Journalist') and
 *     ordinary social roles preserve the standard UmaX social simulation experience.
 *   - Following an Uma Musume and being her official Trainer are always independent.
 */

export interface PersonaRoleDefinition {
  id: string;
  label: string;
  shortLabel: string;
  category: 'tracen-staff' | 'student' | 'media' | 'fan' | 'other';
  description: string;
  enablesTrainerSystem: boolean;
  badgeText?: string;
}

export const PERSONA_ROLE_DEFINITIONS: PersonaRoleDefinition[] = [
  {
    id: 'tracen-trainer',
    label: 'Tracen Trainer',
    shortLabel: 'Tracen Trainer',
    category: 'tracen-staff',
    description:
      'Officially licensed Tracen Academy Trainer. Unlocks Tazuna onboarding, scouting, the dedicated Training Roster, 5-stat training, Infirmary care, recreation, lottery, and Race-Day management.',
    enablesTrainerSystem: true,
    badgeText: 'Unlocks Training System',
  },
  {
    id: 'classmate',
    label: 'Classmate',
    shortLabel: 'Classmate',
    category: 'student',
    description:
      'Fellow student sharing lectures, cafeteria rushes, and everyday campus life around the Ritto and Miho dorms.',
    enablesTrainerSystem: false,
  },
  {
    id: 'academy-student',
    label: 'Student',
    shortLabel: 'Student',
    category: 'student',
    description:
      'Regular student enrolled in Tracen Academy’s general studies track who follows the Twinkle Series closely.',
    enablesTrainerSystem: false,
  },
  {
    id: 'rival-trainee',
    label: 'Rival Trainee',
    shortLabel: 'Rival Trainee',
    category: 'student',
    description:
      'A competitive runner pushing toward the Twinkle Series herself, sparking head-to-head rivalries on the turf and dirt.',
    enablesTrainerSystem: false,
  },
  {
    id: 'student-council',
    label: 'Student Council',
    shortLabel: 'Student Council',
    category: 'student',
    description:
      'Part of the academy council keeping order alongside Symboli Rudolf and Air Groove—managing festivals, curfews, and chaos.',
    enablesTrainerSystem: false,
  },
  {
    id: 'track-journalist',
    label: 'Track Journalist',
    shortLabel: 'Journalist',
    category: 'media',
    description:
      'Reporter covering paddock interviews, morning workouts, and G1 headlines for Twinkle Monthly and UmaX sports desks.',
    enablesTrainerSystem: false,
  },
  {
    id: 'sports-analyst',
    label: 'Sports Analyst',
    shortLabel: 'Analyst',
    category: 'media',
    description:
      'Data-minded racing analyst breaking down split times, track conditions, running styles, and distance suitability.',
    enablesTrainerSystem: false,
  },
  {
    id: 'academy-nutritionist',
    label: 'Team Nutritionist',
    shortLabel: 'Nutritionist',
    category: 'tracen-staff',
    description:
      'Dietetics specialist designing high-calorie recovery meals, carrot parfait limits, and hydration plans.',
    enablesTrainerSystem: false,
  },
  {
    id: 'equipment-specialist',
    label: 'Shoe & Gear Specialist',
    shortLabel: 'Gear Specialist',
    category: 'tracen-staff',
    description:
      'Trackside cobbler and equipment technician fitting specialized racing cleats and protective winter ear wraps.',
    enablesTrainerSystem: false,
  },
  {
    id: 'independent-trainer',
    label: 'Independent Trainer',
    shortLabel: 'Indep. Trainer',
    category: 'other',
    description:
      'A coach working outside Tracen Academy’s official URA registry. Does NOT activate Tracen trainee management mechanics.',
    enablesTrainerSystem: false,
  },
  {
    id: 'superfan',
    label: 'Superfan',
    shortLabel: 'Superfan',
    category: 'fan',
    description:
      'Passionate Twinkle Series fan cheering from the stands, collecting merchandise, and posting live race reactions.',
    enablesTrainerSystem: false,
  },
  {
    id: 'photographer',
    label: 'Trackside Photographer',
    shortLabel: 'Photographer',
    category: 'media',
    description:
      'Freelance photographer capturing golden-hour workouts, Winning Live stages, and candid campus moments.',
    enablesTrainerSystem: false,
  },
];

export const ROLE_PRESETS: string[] = PERSONA_ROLE_DEFINITIONS.map((r) => r.label);

export function getPersonaRoleDefinition(role?: string | null): PersonaRoleDefinition | undefined {
  const norm = String(role || '').trim().toLowerCase();
  if (!norm) return undefined;
  return PERSONA_ROLE_DEFINITIONS.find(
    (r) => r.label.toLowerCase() === norm || r.id === norm
  );
}

/**
 * Strictly returns true ONLY when the persona explicitly holds the official
 * 'Tracen Trainer' role. Unrelated trainer roles (e.g. 'Independent Trainer',
 * 'Personal Trainer', 'Fitness Trainer') return false.
 */
export function isTracenTrainerRole(role?: string | null): boolean {
  const norm = String(role || '').trim().toLowerCase();
  return norm === 'tracen trainer';
}
