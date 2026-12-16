export function getApiErrorMessage(
  error: any,
  fallback = "An unexpected error occurred."
): string {
  const data = error?.response?.data;

  if (!data) return fallback;

  if (typeof data.message === "string" && data.message.trim()) {
    return data.message.trim();
  }
  if (typeof data === "object") {
    const fieldMessages = Object.entries(data)
      .filter(([, v]) => typeof v === "string")
      .map(([k, v]) => `${k}: ${v}`);

    if (fieldMessages.length > 0) {
      return fieldMessages.join("; ");
    }
  }

  return fallback;
}
