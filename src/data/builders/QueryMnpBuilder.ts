import type { QueryMnpRequest } from '@api/models/queryMnp.model';

export class QueryMnpBuilder {
  private readonly request: QueryMnpRequest;

  constructor() {
    this.request = {
      interactionId: '12345679876',
      callerIdentity: 'test',
      operation: 'All',
      serviceIdentifier: '96767571',
    };
  }

  withInteractionId(interactionId: string): QueryMnpBuilder {
    this.request.interactionId = interactionId;
    return this;
  }

  withCallerIdentity(callerIdentity: string): QueryMnpBuilder {
    this.request.callerIdentity = callerIdentity;
    return this;
  }

  withOperation(operation: string): QueryMnpBuilder {
    this.request.operation = operation;
    return this;
  }

  withServiceIdentifier(serviceIdentifier: string): QueryMnpBuilder {
    this.request.serviceIdentifier = serviceIdentifier;
    return this;
  }

  build(): QueryMnpRequest {
    return structuredClone(this.request);
  }
}
