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

// MB-IT Solutions: Zimmerbrand / Wohnungsbrand
// Zwei parallele Teilherausforderungen: Brandbekämpfung + Personenrettung
export namespace RoomFireChallenge {
    // --- Tasks ---
    export const extinguishTask: TaskType = {
        id: 'a3751bb7-1b2a-4d60-af21-3d0e5fddbd51' as TaskType['id'],
        type: 'taskType',
        taskName: 'Innenangriff / Brand löschen',
    };
    export const extinguishTaskDuration = 12_000;

    export const searchTask: TaskType = {
        id: '218818f9-13bc-44c8-9794-09711a898f18' as TaskType['id'],
        type: 'taskType',
        taskName: 'Menschenrettung / Absuchen',
    };
    export const searchTaskDuration = 8_000;

    export const rescueTask: TaskType = {
        id: 'ca46c46a-1f4e-4309-8947-c41600394b6a' as TaskType['id'],
        type: 'taskType',
        taskName: 'Person aus Gefahrenbereich retten',
    };
    export const rescueTaskDuration = 6_000;

    export const firstAidTask: TaskType = {
        id: '9943bd50-f646-4895-a9a5-7e10d47b43d7' as TaskType['id'],
        type: 'taskType',
        taskName: 'Erstversorgung',
    };
    export const firstAidTaskDuration = 5_000;

    // --- Timers ---
    export const flashoverTimerId =
        'f9c774c0-102d-465a-885d-52840b8e345e' as TimerGuard['timerId'];
    export const flashoverTimerDuration = 15_000;

    export const collapseTimerId =
        'd7b6a32f-9557-4e84-848a-012dc93b07a4' as TimerGuard['timerId'];
    export const collapseTimerDuration = 35_000;

    export const survivalTimerId =
        '677b6a45-35d0-4dab-bfde-28926f62f165' as TimerGuard['timerId'];
    export const survivalTimerDuration = 20_000;

    // --- Guards ---
    export const isExtinguished = {
        type: 'taskGuard',
        minProgress: 1,
        taskId: extinguishTask.id,
    } as const;
    export const isFlashoverTimerExpired = {
        type: 'timerGuard',
        minProgress: 1,
        timerId: flashoverTimerId,
    } as const;
    export const isCollapseTimerExpired = {
        type: 'timerGuard',
        minProgress: 1,
        timerId: collapseTimerId,
    } as const;
    export const isSearchComplete = {
        type: 'taskGuard',
        minProgress: 1,
        taskId: searchTask.id,
    } as const;
    export const isRescueComplete = {
        type: 'taskGuard',
        minProgress: 1,
        taskId: rescueTask.id,
    } as const;
    export const isFirstAidComplete = {
        type: 'taskGuard',
        minProgress: 1,
        taskId: firstAidTask.id,
    } as const;
    export const isSurvivalTimerExpired = {
        type: 'timerGuard',
        minProgress: 1,
        timerId: survivalTimerId,
    } as const;

    // --- SM1: Brandbekämpfung ---
    export const sm1Controlled = newTechnicalChallengeState(
        'Brand unter Kontrolle',
        newImageProperties('/assets/fire.svg', 100, 1),
        [],
        [],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Der Innenangriff war erfolgreich. Der Brand ist unter Kontrolle, Nachlöscharbeiten laufen.</p>',
        }
    );
    export const sm1Collapse = newTechnicalChallengeState(
        'Gebäudeteil eingestürzt',
        newImageProperties('/assets/house-fire.svg', 100, 1),
        [],
        [],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Durch die Hitzeeinwirkung ist ein Teil der Deckenkonstruktion eingestürzt. Der Bereich ist einsturzgefährdet.</p>',
        }
    );
    export const sm1Flashover = newTechnicalChallengeState(
        'Flashover – Vollbrand',
        newImageProperties('/assets/house-fire.svg', 100, 1),
        [
            { targetState: sm1Controlled.id, guard: isExtinguished },
            { targetState: sm1Collapse.id, guard: isCollapseTimerExpired },
        ],
        [extinguishTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Der Raum ist schlagartig durchgezündet (Flashover). Das gesamte Geschoss steht in Vollbrand.</p>',
        }
    );
    export const sm1Initial = newTechnicalChallengeState(
        'Zimmerbrand mit starker Rauchentwicklung',
        newImageProperties('/assets/house-fire.svg', 100, 1),
        [
            { targetState: sm1Controlled.id, guard: isExtinguished },
            { targetState: sm1Flashover.id, guard: isFlashoverTimerExpired },
        ],
        [extinguishTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>In einer Wohnung im 2. OG brennt es. Starke Rauchentwicklung aus dem Fenster, Bewohner werden noch in der Wohnung vermutet.</p>',
        }
    );

    // --- SM2: Personenrettung ---
    export const sm2Treated = newTechnicalChallengeState(
        'Person gerettet und erstversorgt',
        newImageProperties('/assets/fire-single-personnel.svg', 80, 1),
        [],
        [],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die vermisste Person wurde gerettet, erstversorgt und ist transportbereit.</p>',
        }
    );
    export const sm2Dead = newTechnicalChallengeState(
        'Person verstorben',
        newImageProperties('/assets/fire-single-personnel.svg', 80, 1),
        [],
        [],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die Person konnte nicht mehr rechtzeitig gerettet werden.</p>',
        }
    );
    export const sm2Rescued = newTechnicalChallengeState(
        'Person aus Gefahrenbereich gebracht',
        newImageProperties('/assets/fire-single-personnel.svg', 80, 1),
        [{ targetState: sm2Treated.id, guard: isFirstAidComplete }],
        [firstAidTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die Person wurde ins Freie gebracht und benötigt Erstversorgung (Rauchgasinhalation).</p>',
        }
    );
    export const sm2Located = newTechnicalChallengeState(
        'Person lokalisiert',
        newImageProperties('/assets/fire-single-personnel.svg', 80, 1),
        [
            { targetState: sm2Rescued.id, guard: isRescueComplete },
            { targetState: sm2Dead.id, guard: isSurvivalTimerExpired },
        ],
        [rescueTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die Person wurde im Schlafzimmer aufgefunden, ist ansprechbar aber orientierungslos.</p>',
        }
    );
    export const sm2Missing = newTechnicalChallengeState(
        'Person vermisst',
        newImageProperties('/assets/fire-single-personnel.svg', 80, 1),
        [
            { targetState: sm2Located.id, guard: isSearchComplete },
            { targetState: sm2Dead.id, guard: isSurvivalTimerExpired },
        ],
        [searchTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Laut Nachbarn befindet sich noch eine Person in der brennenden Wohnung.</p>',
        }
    );

    export const sm1Id = 'eb9632c4-ee3b-482b-af35-b87dbe47e6bf' as StateMachine['id'];
    export const sm2Id = '76104eae-2db3-4e10-8686-e258e5aa61ed' as StateMachine['id'];
}

function buildRoomFireTemplate(): TechnicalChallengeTemplate {
    const sm1States = TypeAssertedObject.fromEntries(
        [
            RoomFireChallenge.sm1Initial,
            RoomFireChallenge.sm1Flashover,
            RoomFireChallenge.sm1Controlled,
            RoomFireChallenge.sm1Collapse,
        ].map<[StateMachineState['id'], StateMachineState]>((s) => [s.id, s])
    ) as { [key: StateMachineState['id']]: StateMachineState };

    const sm1Tasks: StateMachine['tasks'] = {
        [RoomFireChallenge.extinguishTask.id]: {
            taskTypeId: RoomFireChallenge.extinguishTask.id,
            totalDuration: RoomFireChallenge.extinguishTaskDuration,
        },
    };

    const sm1Timers: StateMachine['timers'] = {
        [RoomFireChallenge.flashoverTimerId]: {
            id: RoomFireChallenge.flashoverTimerId,
            name: 'Flashover-Gefahr',
            totalDuration: RoomFireChallenge.flashoverTimerDuration,
        },
        [RoomFireChallenge.collapseTimerId]: {
            id: RoomFireChallenge.collapseTimerId,
            name: 'Einsturzgefahr',
            totalDuration: RoomFireChallenge.collapseTimerDuration,
        },
    };

    const sm2States = TypeAssertedObject.fromEntries(
        [
            RoomFireChallenge.sm2Missing,
            RoomFireChallenge.sm2Located,
            RoomFireChallenge.sm2Rescued,
            RoomFireChallenge.sm2Treated,
            RoomFireChallenge.sm2Dead,
        ].map<[StateMachineState['id'], StateMachineState]>((s) => [s.id, s])
    ) as { [key: StateMachineState['id']]: StateMachineState };

    const sm2Tasks: StateMachine['tasks'] = {
        [RoomFireChallenge.searchTask.id]: {
            taskTypeId: RoomFireChallenge.searchTask.id,
            totalDuration: RoomFireChallenge.searchTaskDuration,
        },
        [RoomFireChallenge.rescueTask.id]: {
            taskTypeId: RoomFireChallenge.rescueTask.id,
            totalDuration: RoomFireChallenge.rescueTaskDuration,
        },
        [RoomFireChallenge.firstAidTask.id]: {
            taskTypeId: RoomFireChallenge.firstAidTask.id,
            totalDuration: RoomFireChallenge.firstAidTaskDuration,
        },
    };

    const sm2Timers: StateMachine['timers'] = {
        [RoomFireChallenge.survivalTimerId]: {
            id: RoomFireChallenge.survivalTimerId,
            name: 'Überlebenszeit im Brandrauch',
            totalDuration: RoomFireChallenge.survivalTimerDuration,
        },
    };

    return {
        type: 'technicalChallengeTemplate',
        id: '5c22405c-6638-424a-aed2-90f9c121224f',
        name: 'Zimmerbrand mit vermisster Person',
        image: newImageProperties('/assets/house-fire.svg', 300, 1),
        primaryStateMachineId: RoomFireChallenge.sm1Id,
        stateMachines: {
            [RoomFireChallenge.sm1Id]: {
                id: RoomFireChallenge.sm1Id,
                name: 'Brandbekämpfung',
                initialStateId: RoomFireChallenge.sm1Initial.id,
                states: sm1States,
                tasks: sm1Tasks,
                timers: sm1Timers,
            },
            [RoomFireChallenge.sm2Id]: {
                id: RoomFireChallenge.sm2Id,
                name: 'Personenrettung',
                initialStateId: RoomFireChallenge.sm2Missing.id,
                states: sm2States,
                tasks: sm2Tasks,
                timers: sm2Timers,
            },
        },
    };
}

let _cachedTemplate: TechnicalChallengeTemplate | undefined;

export function getRoomFireTechnicalChallenge(): TechnicalChallengeTemplate {
    _cachedTemplate ??= buildRoomFireTemplate();
    return _cachedTemplate;
}
