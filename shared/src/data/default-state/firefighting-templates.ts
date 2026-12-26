import type { PersonnelTemplate } from '../../models/personnel-template.js';
import type { MaterialTemplate } from '../../models/material-template.js';
import type { VehicleTemplate } from '../../models/vehicle-template.js';
import { newCanCaterFor } from '../../models/utils/cater-for.js';
import { cloneDeepImmutable } from '../../utils/clone-deep.js';
import {
    defaultOverrideTreatmentRange,
    defaultTreatmentRange,
} from './default-treatment-range.js';

const firefightingSinglePersonnelTemplate: PersonnelTemplate =
    cloneDeepImmutable({
        id: '65e4d0d5-8bfd-46cd-9fd8-f81773dcd4b9',
        type: 'personnelTemplate',
        personnelType: 'feuerwehrMA',
        name: 'Maschinist',
        image: {
            url: '/assets/fire-single-personnel.svg',
            height: 80,
            aspectRatio: 1,
        },
        canCaterFor: newCanCaterFor(1, 1, 1, 'or'),
        overrideTreatmentRange: defaultOverrideTreatmentRange,
        treatmentRange: defaultTreatmentRange,
        abbreviation: 'MA',
    });

const firefightingSquadPersonnelTemplate: PersonnelTemplate =
    cloneDeepImmutable({
        id: '68c6e81d-6dab-459e-843b-d2dbed5498a5',
        type: 'personnelTemplate',
        personnelType: 'feuerwehrTrupp',
        name: 'Trupp',
        image: {
            url: '/assets/fire-squad-personnel.svg',
            height: 80,
            aspectRatio: 1,
        },
        canCaterFor: newCanCaterFor(1, 2, 2, 'and'),
        overrideTreatmentRange: 0,
        treatmentRange: 0,
        abbreviation: 'Tr',
    });

const firefightingLeaderBluePersonnelTemplate: PersonnelTemplate =
    cloneDeepImmutable({
        id: 'bb08d420-a292-451e-bafe-66edd412fc97',
        type: 'personnelTemplate',
        personnelType: 'feuerwehrGF',
        name: 'Grppenführer',
        image: {
            url: '/assets/fire-leader-blue-personnel.svg',
            height: 80,
            aspectRatio: 1,
        },
        canCaterFor: newCanCaterFor(0, 0, 0, 'or'),
        overrideTreatmentRange: defaultOverrideTreatmentRange,
        treatmentRange: defaultTreatmentRange,
        abbreviation: 'GF',
    });

const firefightingLeaderRedPersonnelTemplate: PersonnelTemplate =
    cloneDeepImmutable({
        id: 'd386c725-d9e6-4fef-a762-869ecf7b1bd4',
        type: 'personnelTemplate',
        personnelType: 'feuerwehrZF',
        name: 'Zugführer',
        image: {
            url: '/assets/fire-leader-red-personnel.svg',
            height: 80,
            aspectRatio: 1,
        },
        canCaterFor: newCanCaterFor(0, 0, 0, 'or'),
        overrideTreatmentRange: defaultOverrideTreatmentRange,
        treatmentRange: defaultTreatmentRange,
        abbreviation: 'ZF',
    });

const firefightingLeaderWhitePersonnelTemplate: PersonnelTemplate =
    cloneDeepImmutable({
        id: '5febeb7f-09a1-46ee-bad0-db6ef066d9a8',
        type: 'personnelTemplate',
        personnelType: 'feuerwehrEAL',
        name: 'Einsatzabschnittsleiter',
        image: {
            url: '/assets/fire-leader-white-personnel.svg',
            height: 80,
            aspectRatio: 1,
        },
        canCaterFor: newCanCaterFor(0, 0, 0, 'or'),
        overrideTreatmentRange: defaultOverrideTreatmentRange,
        treatmentRange: defaultTreatmentRange,
        abbreviation: 'EAL',
    });

const firefightingLeaderYellowPersonnelTemplate: PersonnelTemplate =
    cloneDeepImmutable({
        id: '61270b3a-a626-4ce2-b5ca-6431d921b861',
        type: 'personnelTemplate',
        personnelType: 'feuerwehrEL',
        name: 'Einsatzleiter',
        image: {
            url: '/assets/fire-leader-yellow-personnel.svg',
            height: 80,
            aspectRatio: 1,
        },
        canCaterFor: newCanCaterFor(0, 0, 0, 'or'),
        overrideTreatmentRange: defaultOverrideTreatmentRange,
        treatmentRange: defaultTreatmentRange,
        abbreviation: 'EL',
    });

export const firefightingDefaultPersonnelTemplates = {
    ma: firefightingSinglePersonnelTemplate,
    tr: firefightingSquadPersonnelTemplate,
    gf: firefightingLeaderBluePersonnelTemplate,
    zf: firefightingLeaderRedPersonnelTemplate,
    eal: firefightingLeaderWhitePersonnelTemplate,
    el: firefightingLeaderYellowPersonnelTemplate,
} as const;

export const firefightingDefaultPersonnelTemplatesById = Object.fromEntries(
    Object.values(firefightingDefaultPersonnelTemplates).map((template) => [
        template.id,
        template,
    ])
);

const firefightingStandardMaterialTemplate: MaterialTemplate = {
    id: '7613fdec-bb8c-44ef-bff1-255270dd0070',
    type: 'materialTemplate',
    name: 'Einsatzmaterial',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingMedicalMaterialTemplate: MaterialTemplate = {
    id: '53e3df96-89a5-4e4d-8227-bc45a0689813',
    type: 'materialTemplate',
    name: 'Notfallrucksack',
    image: {
        url: '/assets/material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(1, 2, 0, 'and'),
    overrideTreatmentRange: defaultOverrideTreatmentRange,
    treatmentRange: defaultTreatmentRange,
};

const firefightingBreathingApparatusMaterialTemplate: MaterialTemplate = {
    id: 'b5d276b6-fcb1-4b60-9157-2ef4ced67769',
    type: 'materialTemplate',
    name: 'Pressluftatmer',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingTechnicalRescueMaterialTemplate: MaterialTemplate = {
    id: '7f7a3fcb-8a8a-4413-ba5f-91535300157e',
    type: 'materialTemplate',
    name: 'Hydraulisches Rettungsgerät (Schere/Spreizer)',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingHazmatMaterialTemplate: MaterialTemplate = {
    id: 'aa2d607a-6437-4479-a58e-4660a1007685',
    type: 'materialTemplate',
    name: 'Gefahrgut-Messtechnik und Chemikalienschutzanzug',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingWaterTank3000MaterialTemplate: MaterialTemplate = {
    id: '708adbb7-cab4-439e-8904-45b6ad21988f',
    type: 'materialTemplate',
    name: 'Löschwassertank 3.000 l',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingFoamTank120MaterialTemplate: MaterialTemplate = {
    id: '91b9e072-1219-495d-b14a-fa7e975c1c9d',
    type: 'materialTemplate',
    name: 'Schaummitteltank 120 l',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingFoldingTank10000MaterialTemplate: MaterialTemplate = {
    id: '30b3ca9c-d32a-4446-906b-6083f2c10dff',
    type: 'materialTemplate',
    name: 'Faltbehälter Waldbrand 10.000 l',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingHoseB2000MaterialTemplate: MaterialTemplate = {
    id: '7a3e7224-2f93-464f-8243-ff7699f6fb59',
    type: 'materialTemplate',
    name: 'B-Schlauch 2.000 m',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingPumpUltrapower4MaterialTemplate: MaterialTemplate = {
    id: 'b16a1da9-eaac-4c50-a10c-c39a1a067126',
    type: 'materialTemplate',
    name: 'Tragkraftspritze TS Ultrapower 4',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingWaterTank1000MaterialTemplate: MaterialTemplate = {
    id: '56d4b063-68e5-441c-9353-4510ca688580',
    type: 'materialTemplate',
    name: 'Löschwassertank 1.000 l',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingFoam6x20MaterialTemplate: MaterialTemplate = {
    id: 'bcc8e10a-02b5-457d-b911-00e6c620cf4a',
    type: 'materialTemplate',
    name: 'Schaummittel 6 × 20 l',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingFoldingTank5000MaterialTemplate: MaterialTemplate = {
    id: 'b1e4cb39-6b74-48f6-b4dd-4cab0a2e5e20',
    type: 'materialTemplate',
    name: 'Faltbehälter 5.000 l',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

const firefightingHoseCassettesMaterialTemplate: MaterialTemplate = {
    id: '03367f2a-c949-44ff-af27-a1fa9333ab04',
    type: 'materialTemplate',
    name: 'Schlauchkassetten 5 × 3 B-Schläuche',
    image: {
        url: '/assets/big-material.svg',
        height: 35,
        aspectRatio: 1,
    },
    canCaterFor: newCanCaterFor(0, 0, 0, 'and'),
    overrideTreatmentRange: 0,
    treatmentRange: 0,
};

export const firefightingDefaultMaterialTemplates = {
    standard: firefightingStandardMaterialTemplate,
    medical: firefightingMedicalMaterialTemplate,
    breathingApparatus: firefightingBreathingApparatusMaterialTemplate,
    technicalRescue: firefightingTechnicalRescueMaterialTemplate,
    hazmat: firefightingHazmatMaterialTemplate,
    waterTank3000: firefightingWaterTank3000MaterialTemplate,
    foamTank120: firefightingFoamTank120MaterialTemplate,
    foldingTank10000: firefightingFoldingTank10000MaterialTemplate,
    hoseB2000: firefightingHoseB2000MaterialTemplate,
    pumpUltrapower4: firefightingPumpUltrapower4MaterialTemplate,
    waterTank1000: firefightingWaterTank1000MaterialTemplate,
    foam6x20: firefightingFoam6x20MaterialTemplate,
    foldingTank5000: firefightingFoldingTank5000MaterialTemplate,
    hoseCassettes: firefightingHoseCassettesMaterialTemplate,
} as const;

export const firefightingDefaultMaterialTemplatesById = Object.fromEntries(
    Object.values(firefightingDefaultMaterialTemplates).map((template) => [
        template.id,
        template,
    ])
);

const hlfVehicleTemplate: VehicleTemplate = {
    id: '213fb6dc-4746-413f-8bac-3383a2b771a4',
    type: 'vehicleTemplate',
    vehicleType: 'HLF',
    name: `HLF #`,
    image: {
        url: '/assets/hlf-vehicle.png',
        height: 120,
        aspectRatio: 4533 / 1735,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    personnelTemplateIds: [
        firefightingLeaderBluePersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSinglePersonnelTemplate.id,
    ],
    materialTemplateIds: [
        firefightingStandardMaterialTemplate.id,
        firefightingStandardMaterialTemplate.id,
        firefightingStandardMaterialTemplate.id,
        firefightingMedicalMaterialTemplate.id,
    ],
};

// ============================================================================
// Erweiterter Feuerwehr-Fuhrpark (MB-IT Solutions)
// ============================================================================

const lfVehicleTemplate: VehicleTemplate = {
    id: 'ceafc159-e2ab-4b8c-b34f-b8a49ef3b4cc',
    type: 'vehicleTemplate',
    vehicleType: 'LF',
    name: 'LF #',
    image: {
        url: '/assets/hlf-vehicle.png',
        height: 120,
        aspectRatio: 4533 / 1735,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    personnelTemplateIds: [
        firefightingLeaderBluePersonnelTemplate.id,
        firefightingSinglePersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
    ],
    materialTemplateIds: [
        firefightingStandardMaterialTemplate.id,
        firefightingStandardMaterialTemplate.id,
        firefightingBreathingApparatusMaterialTemplate.id,
        firefightingBreathingApparatusMaterialTemplate.id,
    ],
};

const tlfVehicleTemplate: VehicleTemplate = {
    id: 'a8b069fe-2a3b-400d-afe0-5bfc28de4085',
    type: 'vehicleTemplate',
    vehicleType: 'TLF',
    name: 'TLF #',
    image: {
        url: '/assets/hlf-vehicle.png',
        height: 120,
        aspectRatio: 4533 / 1735,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    personnelTemplateIds: [
        firefightingSinglePersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
    ],
    materialTemplateIds: [firefightingStandardMaterialTemplate.id],
};

const dlkVehicleTemplate: VehicleTemplate = {
    id: 'e5dd030e-31c3-4f2f-b877-0b8cb4ceb1a9',
    type: 'vehicleTemplate',
    vehicleType: 'DLK',
    name: 'DLK #',
    image: {
        url: '/assets/hlf-vehicle.png',
        height: 120,
        aspectRatio: 4533 / 1735,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    personnelTemplateIds: [
        firefightingSinglePersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
    ],
    materialTemplateIds: [firefightingStandardMaterialTemplate.id],
};

const rwVehicleTemplate: VehicleTemplate = {
    id: '9b3b8a8c-a1b3-4951-9672-78c7cea33f4c',
    type: 'vehicleTemplate',
    vehicleType: 'RW',
    name: 'RW #',
    image: {
        url: '/assets/hlf-vehicle.png',
        height: 120,
        aspectRatio: 4533 / 1735,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    personnelTemplateIds: [
        firefightingLeaderBluePersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
    ],
    materialTemplateIds: [
        firefightingTechnicalRescueMaterialTemplate.id,
        firefightingTechnicalRescueMaterialTemplate.id,
        firefightingStandardMaterialTemplate.id,
    ],
};

const elwVehicleTemplate: VehicleTemplate = {
    id: '45fc0a92-80db-4299-87af-5b1f0ecd0027',
    type: 'vehicleTemplate',
    vehicleType: 'ELW',
    name: 'ELW #',
    image: {
        url: '/assets/hlf-vehicle.png',
        height: 120,
        aspectRatio: 4533 / 1735,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    personnelTemplateIds: [
        firefightingLeaderRedPersonnelTemplate.id,
        firefightingSinglePersonnelTemplate.id,
    ],
    materialTemplateIds: [],
};

const gwGVehicleTemplate: VehicleTemplate = {
    id: 'b73e2fe9-f385-426a-a49a-42ba71f1053b',
    type: 'vehicleTemplate',
    vehicleType: 'GW-G',
    name: 'GW-G #',
    image: {
        url: '/assets/hlf-vehicle.png',
        height: 120,
        aspectRatio: 4533 / 1735,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    personnelTemplateIds: [
        firefightingLeaderBluePersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
    ],
    materialTemplateIds: [
        firefightingHazmatMaterialTemplate.id,
        firefightingHazmatMaterialTemplate.id,
    ],
};

const tlf3000VehicleTemplate: VehicleTemplate = {
    id: 'cac60ae7-1583-4204-b5b8-b2224c56da08',
    type: 'vehicleTemplate',
    vehicleType: 'TLF 3000',
    name: 'TLF 3000 #',
    image: {
        url: '/assets/tlf3000-vehicle.png',
        height: 118,
        aspectRatio: 1200 / 626,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    // Besatzung Trupp (1/2): Maschinist + Trupp
    personnelTemplateIds: [
        firefightingSinglePersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
    ],
    materialTemplateIds: [
        firefightingStandardMaterialTemplate.id,
        firefightingWaterTank3000MaterialTemplate.id,
        firefightingFoamTank120MaterialTemplate.id,
        firefightingFoldingTank10000MaterialTemplate.id,
    ],
};

const gwL2VehicleTemplate: VehicleTemplate = {
    id: '4ccbcb2d-8369-4fa2-821f-8a10127ffa76',
    type: 'vehicleTemplate',
    vehicleType: 'GW-L2',
    name: 'GW-L2 #',
    image: {
        url: '/assets/gwl2-vehicle.png',
        height: 118,
        aspectRatio: 1200 / 625,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    // Besatzung Staffel (1/5): Staffelführer, Maschinist, 2 Trupps
    personnelTemplateIds: [
        firefightingLeaderBluePersonnelTemplate.id,
        firefightingSinglePersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
    ],
    materialTemplateIds: [
        firefightingStandardMaterialTemplate.id,
        firefightingHoseB2000MaterialTemplate.id,
        firefightingPumpUltrapower4MaterialTemplate.id,
    ],
};

const lf20VehicleTemplate: VehicleTemplate = {
    id: 'e48ad451-bfd8-4d22-8009-c5f7626b2d5f',
    type: 'vehicleTemplate',
    vehicleType: 'LF 20',
    name: 'LF 20 #',
    image: {
        url: '/assets/lf20-vehicle.png',
        height: 118,
        aspectRatio: 1200 / 618,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    personnelTemplateIds: [
        firefightingLeaderBluePersonnelTemplate.id,
        firefightingSinglePersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
    ],
    materialTemplateIds: [
        firefightingStandardMaterialTemplate.id,
        firefightingStandardMaterialTemplate.id,
        firefightingBreathingApparatusMaterialTemplate.id,
        firefightingBreathingApparatusMaterialTemplate.id,
        firefightingBreathingApparatusMaterialTemplate.id,
        firefightingBreathingApparatusMaterialTemplate.id,
    ],
};

const lf20KatSVehicleTemplate: VehicleTemplate = {
    id: '4b355f96-e181-438c-8d1b-ed809c8e151f',
    type: 'vehicleTemplate',
    vehicleType: 'LF 20 KatS',
    name: 'LF 20 KatS #',
    image: {
        url: '/assets/lf20kats-vehicle.png',
        height: 118,
        aspectRatio: 1200 / 618,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    personnelTemplateIds: [
        firefightingLeaderBluePersonnelTemplate.id,
        firefightingSinglePersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
    ],
    materialTemplateIds: [
        firefightingStandardMaterialTemplate.id,
        firefightingBreathingApparatusMaterialTemplate.id,
        firefightingBreathingApparatusMaterialTemplate.id,
        firefightingBreathingApparatusMaterialTemplate.id,
        firefightingBreathingApparatusMaterialTemplate.id,
        firefightingWaterTank1000MaterialTemplate.id,
        firefightingFoam6x20MaterialTemplate.id,
        firefightingFoldingTank5000MaterialTemplate.id,
        firefightingHoseCassettesMaterialTemplate.id,
    ],
};

const mtfVehicleTemplate: VehicleTemplate = {
    id: '9c3cf3ea-1bf8-49e7-ae92-a15c5a45ac43',
    type: 'vehicleTemplate',
    vehicleType: 'MTF',
    name: 'MTF #',
    image: {
        url: '/assets/mtf-vehicle.png',
        height: 107,
        aspectRatio: 1200 / 602,
    },
    patientCapacity: 0,
    patientLoadMinutes: 0,
    personnelTemplateIds: [
        firefightingSinglePersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
        firefightingSquadPersonnelTemplate.id,
    ],
    materialTemplateIds: [
        firefightingStandardMaterialTemplate.id,
    ],
};

export const firefightingDefaultVehicleTemplates = {
    hlf: hlfVehicleTemplate,
    lf: lfVehicleTemplate,
    tlf: tlfVehicleTemplate,
    dlk: dlkVehicleTemplate,
    rw: rwVehicleTemplate,
    elw: elwVehicleTemplate,
    gwG: gwGVehicleTemplate,
    tlf3000: tlf3000VehicleTemplate,
    gwL2: gwL2VehicleTemplate,
    lf20: lf20VehicleTemplate,
    lf20KatS: lf20KatSVehicleTemplate,
    mtf: mtfVehicleTemplate,
} as const;

export const firefightingDefaultVehicleTemplatesById = Object.fromEntries(
    Object.values(firefightingDefaultVehicleTemplates).map((template) => [
        template.id,
        template,
    ])
);
