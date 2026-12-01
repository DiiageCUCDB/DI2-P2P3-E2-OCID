import type { User } from "./user";

export class UserScope {
    userId: string = '';
    scopeId: string = '';
    grantedById: string | null = null;
    grantedAt: string = '';
    deactivatedAt: string | null = null;

    user?: User;
    //scope?: Scope;
    grantedBy?: User;

    constructor(data?: Partial<UserScope>) {
        Object.assign(this, data);
    }
}
