import { faker } from '@faker-js/faker';
import type { CreateUserRequest } from '@api/models/user.model';

export class UserBuilder {
  private readonly request: CreateUserRequest;

  constructor() {
    const timestamp = Date.now();

    this.request = {
      userId: `test${timestamp}@yopmail.com`,
      mobile: '65-98988909',
      email: 'test145377@yopmail.com',
      attributes: {
        uid: 'test145377@yopmail.com',
      },
    };
  }

  withUserId(userId: string): UserBuilder {
    this.request.userId = userId;
    return this;
  }

  withMobile(mobile: string): UserBuilder {
    this.request.mobile = mobile;
    return this;
  }

  withEmail(email: string): UserBuilder {
    this.request.email = email;
    return this;
  }

  withUid(uid: string): UserBuilder {
    this.request.attributes.uid = uid;
    return this;
  }

  withSameEmailAndUid(value?: string): UserBuilder {
    const email = value ?? faker.internet.email().toLowerCase();

    this.request.email = email;
    this.request.attributes.uid = email;

    return this;
  }

  build(): CreateUserRequest {
    return structuredClone(this.request);
  }
}
