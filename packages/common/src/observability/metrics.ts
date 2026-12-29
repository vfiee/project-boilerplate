export interface IMetricSample {
	serviceName: string
	uptimeSeconds: number
	rssBytes: number
	heapUsedBytes: number
	heapTotalBytes: number
	requestsTotal: number
	requestsInFlight: number
}

export class MetricsRegistry {
	private requestsTotal = 0
	private requestsInFlight = 0

	incrementRequests(): void {
		this.requestsTotal += 1
	}

	beginRequest(): void {
		this.requestsTotal += 1
		this.requestsInFlight += 1
	}

	endRequest(): void {
		if (this.requestsInFlight > 0) {
			this.requestsInFlight -= 1
		}
	}

	getRequestsTotal(): number {
		return this.requestsTotal
	}

	getRequestsInFlight(): number {
		return this.requestsInFlight
	}

	snapshot(serviceName: string): IMetricSample {
		const mem = process.memoryUsage()
		return {
			serviceName,
			uptimeSeconds: Math.floor(process.uptime()),
			rssBytes: mem.rss,
			heapUsedBytes: mem.heapUsed,
			heapTotalBytes: mem.heapTotal,
			requestsTotal: this.requestsTotal,
			requestsInFlight: this.requestsInFlight
		}
	}
}

export function renderPrometheusMetrics(sample: IMetricSample): string {
	const label = `service="${sample.serviceName}"`
	return [
		"# HELP process_uptime_seconds Process uptime in seconds.",
		"# TYPE process_uptime_seconds gauge",
		`process_uptime_seconds{${label}} ${sample.uptimeSeconds}`,
		"# HELP process_resident_memory_bytes Resident memory size in bytes.",
		"# TYPE process_resident_memory_bytes gauge",
		`process_resident_memory_bytes{${label}} ${sample.rssBytes}`,
		"# HELP nodejs_heap_used_bytes Node.js heap memory used in bytes.",
		"# TYPE nodejs_heap_used_bytes gauge",
		`nodejs_heap_used_bytes{${label}} ${sample.heapUsedBytes}`,
		"# HELP nodejs_heap_total_bytes Node.js total heap memory in bytes.",
		"# TYPE nodejs_heap_total_bytes gauge",
		`nodejs_heap_total_bytes{${label}} ${sample.heapTotalBytes}`,
		"# HELP http_requests_total Total HTTP requests observed.",
		"# TYPE http_requests_total counter",
		`http_requests_total{${label}} ${sample.requestsTotal}`,
		"# HELP http_requests_in_flight Current in-flight HTTP requests.",
		"# TYPE http_requests_in_flight gauge",
		`http_requests_in_flight{${label}} ${sample.requestsInFlight}`,
		""
	].join("\n")
}
