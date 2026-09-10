import type { TechnicalChallengeTemplate } from '../../models/technical-challenge/technical-challenge-template.js';
import type { UUID } from '../../utils/uuid.js';
import { getDefaultTechnicalChallengeTemplate } from './tmp-default-technical-challenge.js';
import { getBasementExplosionTechnicalChallenge } from './tmp-basementexplosion-technical-challenge.js';
import { getRoomFireTechnicalChallenge } from './tmp-roomfire-technical-challenge.js';
import { getTrafficAccidentTechnicalChallenge } from './tmp-trafficaccident-technical-challenge.js';
import { getHazmatTechnicalChallenge } from './tmp-hazmat-technical-challenge.js';

export const defaultTechnicalChallengeTemplates: {
    [key in UUID]: TechnicalChallengeTemplate;
} = Object.fromEntries(
    [
        getDefaultTechnicalChallengeTemplate(),
        getBasementExplosionTechnicalChallenge(),
        getRoomFireTechnicalChallenge(),
        getTrafficAccidentTechnicalChallenge(),
        getHazmatTechnicalChallenge(),
    ].map((t) => [t.id, t])
);
