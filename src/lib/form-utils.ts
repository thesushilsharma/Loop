/**
 * Normalize TanStack Form field errors into shadcn FieldError shape.
 */
export function toFieldErrors(
  errors: ReadonlyArray<unknown>,
): Array<{ message?: string } | undefined> | undefined {
  const normalized = errors
    .map((err) => {
      if (!err) return undefined;
      if (typeof err === "string") return { message: err };
      if (typeof err === "object" && "message" in err) {
        return { message: String((err as { message: unknown }).message) };
      }
      return { message: String(err) };
    })
    .filter((item): item is { message: string } => Boolean(item?.message));

  return normalized.length > 0 ? normalized : undefined;
}
