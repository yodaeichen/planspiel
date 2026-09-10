import {
    newTechnicalChallengeState,
    type StateMachine,
    type StateMachineState,
    type TimerGuard,
} from '../../models/technical-challenge/state-machine.js';
import type { TaskType } from '../../models/task-type.js';
import type { TechnicalChallengeTemplate } from '../../models/technical-challenge/technical-challenge-template.js';
import { newImageProperties } from '../../models/utils/image-properties.js';
import { TypeAssertedObject } from '../../utils/type-asserted-object.js';

// MB-IT Solutions: Gefahrgut-/ABC-Einsatz
// Eine Teilherausforderung: Absperren + Identifizieren -> Abdichten -> Dekontamination
export namespace HazmatChallenge {
    // --- Tasks ---
    export const cordonTask: TaskType = {
        id: 'e32a231a-ba0e-4d08-9182-286c7ca099ec' as TaskType['id'],
        type: 'taskType',
        taskName: 'Gefahrenbereich absperren',
    };
    export const cordonTaskDuration = 4_000;

    export const identifyTask: TaskType = {
        id: 'a60994ae-d91e-4d71-94b6-98b100ec9a5e' as TaskType['id'],
        type: 'taskType',
        taskName: 'Stoff identifizieren (Messtechnik)',
    };
    export const identifyTaskDuration = 6_000;

    export const sealTask: TaskType = {
        id: 'add28102-ad83-4fab-a4cf-bd5eafca09b8' as TaskType['id'],
        type: 'taskType',
        taskName: 'Leckage abdichten',
    };
    export const sealTaskDuration = 8_000;

    export const decontaminateTask: TaskType = {
        id: 'e3134521-3e67-4ae2-8aad-a2bd95630d76' as TaskType['id'],
        type: 'taskType',
        taskName: 'Dekontamination',
    };
    export const decontaminateTaskDuration = 7_000;

    // --- Timer ---
    export const spreadTimerId =
        'c6722d40-37e7-416b-952a-16df092b3899' as TimerGuard['timerId'];
    export const spreadTimerDuration = 14_000;

    // --- Guards ---
    export const isCordoned = {
        type: 'taskGuard',
        minProgress: 1,
        taskId: cordonTask.id,
    } as const;
    export const isIdentified = {
        type: 'taskGuard',
        minProgress: 1,
        taskId: identifyTask.id,
    } as const;
    export const isCordonedAndIdentified = {
        type: 'andGuard',
        guards: [isCordoned, isIdentified],
    } as const;
    export const isSealed = {
        type: 'taskGuard',
        minProgress: 1,
        taskId: sealTask.id,
    } as const;
    export const isDecontaminated = {
        type: 'taskGuard',
        minProgress: 1,
        taskId: decontaminateTask.id,
    } as const;
    export const isSpreadTimerExpired = {
        type: 'timerGuard',
        minProgress: 1,
        timerId: spreadTimerId,
    } as const;

    // --- States ---
    export const resolved = newTechnicalChallengeState(
        'Einsatzstelle dekontaminiert und freigegeben',
        newImageProperties('/assets/big-material.svg', 100, 1),
        [],
        [],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die Leckage ist abgedichtet, die Einsatzstelle dekontaminiert und für den Normalbetrieb freigegeben.</p>',
        }
    );
    export const sealed = newTechnicalChallengeState(
        'Leckage abgedichtet – Dekontamination läuft',
        newImageProperties('/assets/big-material.svg', 100, 1),
        [{ targetState: resolved.id, guard: isDecontaminated }],
        [decontaminateTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die Leckage wurde abgedichtet. Betroffene Einsatzkräfte und Bereiche müssen dekontaminiert werden.</p>',
        }
    );
    export const identified = newTechnicalChallengeState(
        'Stoff identifiziert – Leckage muss abgedichtet werden',
        newImageProperties('/assets/big-material.svg', 100, 1),
        [{ targetState: sealed.id, guard: isSealed }],
        [sealTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die Messtechnik hat den austretenden Stoff identifiziert. Nun muss die Leckage abgedichtet werden.</p>',
        }
    );
    export const spread = newTechnicalChallengeState(
        'Gefahrstoffwolke breitet sich aus',
        newImageProperties('/assets/big-material.svg', 100, 1),
        [{ targetState: identified.id, guard: isCordonedAndIdentified }],
        [cordonTask.id, identifyTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die Gefahrstoffwolke hat sich weiter ausgebreitet, der Absperrbereich muss vergrößert werden.</p>',
        }
    );
    export const initial = newTechnicalChallengeState(
        'Gefahrgutunfall – Austritt eines unbekannten Stoffes',
        newImageProperties('/assets/big-material.svg', 100, 1),
        [
            { targetState: identified.id, guard: isCordonedAndIdentified },
            { targetState: spread.id, guard: isSpreadTimerExpired },
        ],
        [cordonTask.id, identifyTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Bei einem Transportunfall tritt ein unbekannter Stoff aus einem beschädigten Behälter aus. Der Gefahrenbereich muss abgesperrt und der Stoff identifiziert werden.</p>',
        }
    );

    export const stateMachineId =
        '5df05641-adc7-4706-964c-772a74787d24' as StateMachine['id'];
}

function buildHazmatTemplate(): TechnicalChallengeTemplate {
    const states = TypeAssertedObject.fromEntries(
        [
            HazmatChallenge.initial,
            HazmatChallenge.spread,
            HazmatChallenge.identified,
            HazmatChallenge.sealed,
            HazmatChallenge.resolved,
        ].map<[StateMachineState['id'], StateMachineState]>((s) => [s.id, s])
    ) as { [key: StateMachineState['id']]: StateMachineState };

    const tasks: StateMachine['tasks'] = {
        [HazmatChallenge.cordonTask.id]: {
            taskTypeId: HazmatChallenge.cordonTask.id,
            totalDuration: HazmatChallenge.cordonTaskDuration,
        },
        [HazmatChallenge.identifyTask.id]: {
            taskTypeId: HazmatChallenge.identifyTask.id,
            totalDuration: HazmatChallenge.identifyTaskDuration,
        },
        [HazmatChallenge.sealTask.id]: {
            taskTypeId: HazmatChallenge.sealTask.id,
            totalDuration: HazmatChallenge.sealTaskDuration,
        },
        [HazmatChallenge.decontaminateTask.id]: {
            taskTypeId: HazmatChallenge.decontaminateTask.id,
            totalDuration: HazmatChallenge.decontaminateTaskDuration,
        },
    };

    const timers: StateMachine['timers'] = {
        [HazmatChallenge.spreadTimerId]: {
            id: HazmatChallenge.spreadTimerId,
            name: 'Ausbreitung der Gefahrstoffwolke',
            totalDuration: HazmatChallenge.spreadTimerDuration,
        },
    };

    return {
        type: 'technicalChallengeTemplate',
        id: '841c8ef6-9cba-4857-a7c3-465883641acd',
        name: 'Gefahrgut-/ABC-Einsatz',
        image: newImageProperties('/assets/big-material.svg', 300, 1),
        primaryStateMachineId: HazmatChallenge.stateMachineId,
        stateMachines: {
            [HazmatChallenge.stateMachineId]: {
                id: HazmatChallenge.stateMachineId,
                name: 'Gefahrgutabwehr',
                initialStateId: HazmatChallenge.initial.id,
                states,
                tasks,
                timers,
            },
        },
    };
}

let _cachedTemplate: TechnicalChallengeTemplate | undefined;

export function getHazmatTechnicalChallenge(): TechnicalChallengeTemplate {
    _cachedTemplate ??= buildHazmatTemplate();
    return _cachedTemplate;
}
