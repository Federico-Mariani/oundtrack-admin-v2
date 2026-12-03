export function economyIdentifier(input: string): string | null {
  const normalized = input.trim().toLowerCase();
  return /^[a-f\d]{8}-[a-f\d]{4}-[1-8][a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/.test(normalized)
    ? normalized
    : null;
}
