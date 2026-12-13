/**
 * Fixed monthly expense (rent, internet, subscriptions...). It is independent of the
 * origins, transactions and debts: checking it off as paid does not move any balance.
 * `paid` is the current state of the checklist; the user resets it whenever they want.
 * The user comes from the token, so the requests do not carry user_id.
 */
export interface FixedExpenseRequest {
    name: string;
    amount: number;
    /** Day of the month it is due (1-31); 0 = no day. */
    due_day: number;
    description: string;
}

export interface FixedExpensePaidRequest {
    paid: boolean;
}

export interface FixedExpenseResponse {
    _id: string;
    user_id: string;
    name: string;
    amount: number;
    due_day: number;
    description: string;
    paid: boolean;
    created_at: string;
    updated_at: string;
}

export interface ApiFixedExpenseResponse {
    body: FixedExpenseResponse;
    message: string;
    success: boolean;
}

export interface ApiFixedExpenseResponseList {
    body: FixedExpenseResponse[];
    message: string;
    success: boolean;
}
