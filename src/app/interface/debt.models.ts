import { TransactionResponse } from "./transaction.models";

/** Lent: me deben (presté dinero). Borrowed: debo (me prestaron dinero). */
export type DebtDirection = "Lent" | "Borrowed";

export type DebtStatus = "Active" | "Paid";

/** Subjects of the transactions linked to a debt (type "Debt"). */
export const DEBT_SUBJECT_OPENING = "Préstamo";
export const DEBT_SUBJECT_PAYMENT = "Abono";
/** The debt grows after being created (e.g. a credit card purchase). */
export const DEBT_SUBJECT_INCREASE = "Aumento";

export const DEBT_DIRECTION_LABELS: Record<DebtDirection, string> = {
    Lent: "Me deben",
    Borrowed: "Debo",
};

export const DEBT_STATUS_LABELS: Record<DebtStatus, string> = {
    Active: "Activa",
    Paid: "Pagada",
};

export interface DebtRequest {
    user_id: string;
    person_business: string;
    direction: DebtDirection;
    amount: number;
    description: string;
    created: string;
    /** Optional: when set, the opening transaction is created and the origin balance moves. */
    origin_id: string;
}

export interface DebtUpdateRequest {
    person_business: string;
    description: string;
    created: string;
}

export interface DebtResponse {
    _id: string;
    user_id: string;
    person_business: string;
    direction: DebtDirection;
    initial_amount: number;
    balance: number;
    status: DebtStatus;
    description: string;
    created: string;
    created_at: string;
    updated_at: string;
}

export interface ApiDebtResponse {
    body: DebtResponse;
    message: string;
    success: boolean;
}

export interface ApiDebtResponseList {
    body: DebtResponse[];
    message: string;
    success: boolean;
}

export interface ApiDebtTransactionList {
    body: TransactionResponse[];
    message: string;
    success: boolean;
}
