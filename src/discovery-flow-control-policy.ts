export const flowTextInputTypes = ["text", "email", "search", "tel", "url"];
export const flowNativeValueInputs = { slider: "range", date: "date", time: "time", color: "color" } as const;
export const isFlowNativeValueType = (type: string): type is keyof typeof flowNativeValueInputs =>
  Object.hasOwn(flowNativeValueInputs, type);
export const sensitiveFlowAutocomplete = "^(username|current-password|new-password|one-time-code|webauthn|cc-.+)$";
