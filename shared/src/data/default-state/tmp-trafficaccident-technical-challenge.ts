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

// MB-IT Solutions: Verkehrsunfall mit technischer Rettung
// Eine Teilherausforderung: Fahrzeug sichern -> technische Rettung -> Erstversorgung
export namespace TrafficAccidentChallenge {
    // --- Tasks ---
    export const stabilizeTask: TaskType = {
        id: '2c9ec007-6d51-4f6a-8e2a-56df912003a1' as TaskType['id'],
        type: 'taskType',
        taskName: 'Fahrzeug sichern / unterbauen',
    };
    export const stabilizeTaskDuration = 4_000;

    export const extricationTask: TaskType = {
        id: '152eb9af-0595-4ee9-ab1a-986a17f348de' as TaskType['id'],
        type: 'taskType',
        taskName: 'Technische Rettung (Schere/Spreizer)',
    };
    export const extricationTaskDuration = 10_000;

    export const firstAidTask: TaskType = {
        id: '4166901f-efe1-4ed4-be8f-045acc934906' as TaskType['id'],
        type: 'taskType',
        taskName: 'Erstversorgung',
    };
    export const firstAidTaskDuration = 6_000;

    // --- Timer ---
    export const deteriorationTimerId =
        '53f73381-ee3f-4077-955e-2f2efa1ce2d8' as TimerGuard['timerId'];
    export const deteriorationTimerDuration = 18_000;

    // --- Guards ---
    export const isStabilized = {
        type: 'taskGuard',
        minProgress: 1,
        taskId: stabilizeTask.id,
    } as const;
    export const isExtricated = {
        type: 'taskGuard',
        minProgress: 1,
        taskId: extricationTask.id,
    } as const;
    export const isFirstAidComplete = {
        type: 'taskGuard',
        minProgress: 1,
        taskId: firstAidTask.id,
    } as const;
    export const isDeteriorationTimerExpired = {
        type: 'timerGuard',
        minProgress: 1,
        timerId: deteriorationTimerId,
    } as const;

    // --- States ---
    export const treatedCritical = newTechnicalChallengeState(
        'Person kritisch erstversorgt – Sofortiger Transport',
        newImageProperties('/assets/blue_car_broken.png', 100, 1),
        [],
        [],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die Person wurde befreit und erstversorgt, der Zustand ist kritisch. Sofortiger Transport erforderlich.</p>',
        }
    );
    export const treated = newTechnicalChallengeState(
        'Person erstversorgt – transportbereit',
        newImageProperties('/assets/blue_car_broken.png', 100, 1),
        [],
        [],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die Person wurde befreit und erstversorgt. Sie ist ansprechbar und transportbereit.</p>',
        }
    );
    export const extricatedCritical = newTechnicalChallengeState(
        'Person befreit – kritischer Zustand',
        newImageProperties('/assets/blue_car_broken.png', 100, 1),
        [{ targetState: treatedCritical.id, guard: isFirstAidComplete }],
        [firstAidTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die Person wurde aus dem Fahrzeug befreit, ist jedoch nicht mehr ansprechbar.</p>',
        }
    );
    export const extricated = newTechnicalChallengeState(
        'Person befreit – ansprechbar',
        newImageProperties('/assets/blue_car_broken.png', 100, 1),
        [{ targetState: treated.id, guard: isFirstAidComplete }],
        [firstAidTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Die Person wurde erfolgreich aus dem Fahrzeug befreit und ist ansprechbar.</p>',
        }
    );
    export const extricating = newTechnicalChallengeState(
        'Fahrzeug gesichert – technische Rettung läuft',
        newImageProperties('/assets/blue_car_broken.png', 100, 1),
        [
            { targetState: extricated.id, guard: isExtricated },
            {
                targetState: extricatedCritical.id,
                guard: isDeteriorationTimerExpired,
            },
        ],
        [extricationTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Das Fahrzeug ist gesichert. Der Fahrer ist im Fahrzeug eingeklemmt und muss technisch befreit werden.</p>',
        }
    );
    export const initial = newTechnicalChallengeState(
        'Verkehrsunfall – PKW auf der Seite, Person eingeklemmt',
        newImageProperties('/assets/blue_car_broken.png', 100, 1),
        [
            { targetState: extricating.id, guard: isStabilized },
            {
                targetState: extricatedCritical.id,
                guard: isDeteriorationTimerExpired,
            },
        ],
        [stabilizeTask.id],
        {
            type: 'userGeneratedContent',
            content:
                '<p>Ein PKW ist von der Fahrbahn abgekommen und liegt auf der Seite. Der Fahrer ist eingeklemmt und ansprechbar, aber der Zustand kann sich verschlechtern.</p>',
        }
    );

    export const stateMachineId =
        'f7bb76a0-d9a1-40b9-9d63-f773ab297dd9' as StateMachine['id'];
}

function buildTrafficAccidentTemplate(): TechnicalChallengeTemplate {
    const states = TypeAssertedObject.fromEntries(
        [
            TrafficAccidentChallenge.initial,
            TrafficAccidentChallenge.extricating,
            TrafficAccidentChallenge.extricated,
            TrafficAccidentChallenge.extricatedCritical,
            TrafficAccidentChallenge.treated,
            TrafficAccidentChallenge.treatedCritical,
        ].map<[StateMachineState['id'], StateMachineState]>((s) => [s.id, s])
    ) as { [key: StateMachineState['id']]: StateMachineState };

    const tasks: StateMachine['tasks'] = {
        [TrafficAccidentChallenge.stabilizeTask.id]: {
            taskTypeId: TrafficAccidentChallenge.stabilizeTask.id,
            totalDuration: TrafficAccidentChallenge.stabilizeTaskDuration,
        },
        [TrafficAccidentChallenge.extricationTask.id]: {
            taskTypeId: TrafficAccidentChallenge.extricationTask.id,
            totalDuration: TrafficAccidentChallenge.extricationTaskDuration,
        },
        [TrafficAccidentChallenge.firstAidTask.id]: {
            taskTypeId: TrafficAccidentChallenge.firstAidTask.id,
            totalDuration: TrafficAccidentChallenge.firstAidTaskDuration,
        },
    };

    const timers: StateMachine['timers'] = {
        [TrafficAccidentChallenge.deteriorationTimerId]: {
            id: TrafficAccidentChallenge.deteriorationTimerId,
            name: 'Zustandsverschlechterung',
            totalDuration:
                TrafficAccidentChallenge.deteriorationTimerDuration,
        },
    };

    return {
        type: 'technicalChallengeTemplate',
        id: '03c1df83-7706-4452-8c89-38e6f52f3dad',
        name: 'Verkehrsunfall mit technischer Rettung',
        image: newImageProperties('/assets/blue_car_broken.png', 300, 1),
        primaryStateMachineId: TrafficAccidentChallenge.stateMachineId,
        stateMachines: {
            [TrafficAccidentChallenge.stateMachineId]: {
                id: TrafficAccidentChallenge.stateMachineId,
                name: 'Technische Rettung',
                initialStateId: TrafficAccidentChallenge.initial.id,
                states,
                tasks,
                timers,
            },
        },
    };
}

let _cachedTemplate: TechnicalChallengeTemplate | undefined;

export function getTrafficAccidentTechnicalChallenge(): TechnicalChallengeTemplate {
    _cachedTemplate ??= buildTrafficAccidentTemplate();
    return _cachedTemplate;
}
