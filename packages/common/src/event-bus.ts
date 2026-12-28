import { DynamicModule, Injectable, Logger, Module } from "@nestjs/common"
import type { EventTopic, IEventEnvelope, ServiceName } from "../../contracts/src"
import { generateTraceId } from "./utils"

export const DEFAULT_RETRY_LIMIT = 3

export function getDeadLetterQueueName(queueName: string): string {
	return `${queueName}.dlq`
}

export interface IEventBus {
	publish<TPayload>(
		topic: EventTopic,
		payload: TPayload,
		options?: { source?: ServiceName; traceId?: string }
	): Promise<IEventEnvelope<TPayload>>
}

export const EVENT_BUS = Symbol("EVENT_BUS")

export function createEventEnvelope<TPayload>(
	topic: EventTopic,
	payload: TPayload,
	options?: { source?: ServiceName; traceId?: string }
): IEventEnvelope<TPayload> {
	return {
		eventId: generateTraceId(),
		topic,
		source: options?.source ?? "demo-service",
		traceId: options?.traceId ?? generateTraceId(),
		timestamp: new Date().toISOString(),
		payload
	}
}

@Injectable()
export class LogEventBusService implements IEventBus {
	private readonly logger = new Logger("EventBus")

	async publish<TPayload>(
		topic: EventTopic,
		payload: TPayload,
		options?: { source?: ServiceName; traceId?: string }
	): Promise<IEventEnvelope<TPayload>> {
		const envelope = createEventEnvelope(topic, payload, options)
		this.logger.log(
			`[EventBus:Log] topic=${topic} eventId=${envelope.eventId} traceId=${envelope.traceId} source=${envelope.source}`
		)
		return envelope
	}
}

@Injectable()
export class RabbitMqEventBusService implements IEventBus {
	private readonly logger = new Logger("RabbitMqEventBus")

	constructor(private readonly url: string) {}

	getConnectionUrl(): string {
		return this.url
	}

	async publish<TPayload>(
		topic: EventTopic,
		payload: TPayload,
		options?: { source?: ServiceName; traceId?: string }
	): Promise<IEventEnvelope<TPayload>> {
		const envelope = createEventEnvelope(topic, payload, options)
		this.logger.log(
			`[EventBus:RabbitMQ] topic=${topic} dlq=${getDeadLetterQueueName(topic)} eventId=${envelope.eventId} traceId=${envelope.traceId}`
		)
		return envelope
	}
}

@Module({})
export class EventBusModule {
	static forRoot(rabbitMqUrl = process.env.RABBITMQ_URL): DynamicModule {
		const useRabbitMq = Boolean(rabbitMqUrl && rabbitMqUrl.trim().length > 0)
		return {
			module: EventBusModule,
			providers: [
				{
					provide: EVENT_BUS,
					useFactory: () =>
						useRabbitMq
							? new RabbitMqEventBusService(rabbitMqUrl!.trim())
							: new LogEventBusService()
				}
			],
			exports: [EVENT_BUS]
		}
	}
}
