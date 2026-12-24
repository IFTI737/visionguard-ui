/** Choices used by more than one form. The values are the words the backend stores. */
export const SEVERITY_OPTIONS = [{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }, { value: "critical", label: "Critical" }];
export const RECORDING_OPTIONS = [{ value: "incident_only", label: "Only around incidents" }, { value: "continuous", label: "Always" }, { value: "off", label: "Off" }];
export const recordingLabel = (mode: string) => RECORDING_OPTIONS.find((o) => o.value === mode)?.label ?? mode;
export const ROLE_OPTIONS = [{ value: "manager", label: "Manager" }, { value: "guard", label: "Guard" }, { value: "viewer", label: "Viewer" }];
export const DEVICE_KINDS: Record<string, string> = { gateway: "Box on your network", browser: "Phone or browser", simulator: "Simulator", cloud_worker: "Cloud" };
