export type MessageObject = {
  [key: string]: string | MessageObject;
};

function isMessageObject(value: string | MessageObject): value is MessageObject {
  return typeof value === "object" && value !== null;
}

export function mergeMessages(fallback: MessageObject, localized: MessageObject): MessageObject {
  const merged: MessageObject = { ...fallback };

  for (const [key, localizedValue] of Object.entries(localized)) {
    if (typeof localizedValue === "string" && localizedValue.trim() === "") continue;
    const fallbackValue = fallback[key];
    merged[key] =
      fallbackValue !== undefined &&
      isMessageObject(fallbackValue) &&
      isMessageObject(localizedValue)
        ? mergeMessages(fallbackValue, localizedValue)
        : localizedValue;
  }

  return merged;
}
