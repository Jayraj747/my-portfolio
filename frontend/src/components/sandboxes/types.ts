export interface ApiTraceCallback {
  onApiTrace?: (trace: {
    endpoint: string;
    method: string;
    request: unknown;
    response: unknown;
    status: number;
    latencyMs: number;
  }) => void;
}
