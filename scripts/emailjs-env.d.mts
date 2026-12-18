export interface EmailjsVar { key: string; label: string; where: string }
export const EMAILJS_VARS: EmailjsVar[];
export function checkEmailjsEnv(env: Record<string, string | undefined>): string[];
export function formatEmailjsProblems(problems: string[]): string;
