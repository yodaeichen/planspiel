import { technicalChallengeTemplateSchema } from '../../models/technical-challenge/technical-challenge-template.js';
import { vehicleTemplateSchema } from '../../models/vehicle-template.js';
import { materialTemplateSchema } from '../../models/material-template.js';
import { personnelTemplateSchema } from '../../models/personnel-template.js';
import { defaultTechnicalChallengeTemplates } from './technical-challenge-templates.js';
import {
    firefightingDefaultMaterialTemplates,
    firefightingDefaultPersonnelTemplates,
    firefightingDefaultVehicleTemplates,
} from './firefighting-templates.js';

describe('Feuerwehr-Vorlagen (planspiel)', () => {
    it('hat gültige Fahrzeug-, Material- und Personalvorlagen', () => {
        for (const [schema, templates] of [
            [vehicleTemplateSchema, firefightingDefaultVehicleTemplates],
            [materialTemplateSchema, firefightingDefaultMaterialTemplates],
            [personnelTemplateSchema, firefightingDefaultPersonnelTemplates],
        ] as const) {
            for (const [key, template] of Object.entries(templates)) {
                const result = schema.safeParse(template);
                expect({ key, success: result.success }).toStrictEqual({
                    key,
                    success: true,
                });
            }
        }
    });

    it('verwendet eindeutige IDs und verweist nur auf vorhandene Vorlagen', () => {
        const personnelIds = new Set(
            Object.values(firefightingDefaultPersonnelTemplates).map((t) => t.id)
        );
        const materialIds = new Set(
            Object.values(firefightingDefaultMaterialTemplates).map((t) => t.id)
        );
        const vehicles = Object.values(firefightingDefaultVehicleTemplates);
        expect(new Set(vehicles.map((v) => v.id)).size).toBe(vehicles.length);
        for (const vehicle of vehicles) {
            for (const id of vehicle.personnelTemplateIds) {
                expect(personnelIds.has(id)).toBe(true);
            }
            for (const id of vehicle.materialTemplateIds) {
                expect(materialIds.has(id)).toBe(true);
            }
        }
    });

    it('enthält alle Einsatzszenarien als gültige Vorlagen', () => {
        const names = Object.values(defaultTechnicalChallengeTemplates).map(
            (t) => t.name
        );
        expect(names).toEqual(
            expect.arrayContaining([
                'Zimmerbrand mit vermisster Person',
                'Verkehrsunfall mit technischer Rettung',
                'Gefahrgut-/ABC-Einsatz',
            ])
        );
        for (const template of Object.values(defaultTechnicalChallengeTemplates)) {
            expect(
                technicalChallengeTemplateSchema.safeParse(template).success
            ).toBe(true);
        }
    });
});
