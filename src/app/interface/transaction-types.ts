/**
 * Transaction types as the backend stores them, with the label shown in the UI.
 * Use the code in requests and filters and the label only for display.
 */
export const TRANSACTION_TYPES: { code: string, label: string }[] = [
    { code: "Income", label: "Entrada" },
    { code: "Output", label: "Salida" },
    { code: "Debt", label: "Deuda" },
    { code: "Exchange", label: "Intercambio" },
];

export function transactionTypeLabel(code: string): string {
    return TRANSACTION_TYPES.find(type => type.code === code)?.label ?? code;
}
