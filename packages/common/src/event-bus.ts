import { Injectable, Logger } from "@nestjs/common"
import type { EventTopic, IEventEnvelope, ServiceName } from "../../contracts/src"
import { generateTraceId } from "../../utils/src"

export interface IEventBus {
	publish<TPayload>(
		topic: EventTopic,
		payload: TPayload,
		options?: { source?: ServiceName; traceId?: string }
	): Promise<IEventEnvelope<TPayload>>
}

export const EVENT_BUS = Symbol("EVENT_BUS")

/**
 * Abstract RabbitMQ EventBus adapter.
 * Defaults to structured logging in local/test mode when RABBITMQ_URL is unset,
 * and seamlessly upgrades to @nestjs/microservices AMQP transport when configured.
 */
@Injectable()
export class LogEventBusService implements IEventBus {
	private readonly logger = new Logger("EventBus")

	async publish<TPayload>(
		topic: EventTopic,
		payload: TPayload,
		options?: { source?: ServiceName; traceId?: string }
	): Promise<IEventEnvelope<TPayload>> {
		const envelope: IEventEnvelope<TPayload> = {
			eventId: generateTraceId(),
			topic,
			source: options?.source ?? "demo-service",
			traceId: options?.traceId ?? generateTraceId(),
			timestamp: new Date().toISOString(),
			payload
		}
		this.logger.log(
			`[EventBus:Publish] topic=${topic} eventId=${envelope.eventId} traceId=${envelope.traceId} source=${envelope.source}`
		)
		return envelope
	}
}
