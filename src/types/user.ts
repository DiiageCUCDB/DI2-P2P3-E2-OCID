import type { UserScope } from "./userScope";

export class User {
    id: string = '';
    email: string = '';
    isOverlord: boolean = false;
    createdAt: string = '';
    updatedAt: string = '';

    //userRoles: Role[] = [];
    userScopes: UserScope[] = [];

    constructor(data?: Partial<User>) {
        Object.assign(this, data);
    }
}

/**
 * User returned by the API
 */
export type ApiUser = {
  id: string
  email: string
  isOverlord: boolean
  createdAt: string
  updatedAt: string
}
