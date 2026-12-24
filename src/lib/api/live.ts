/** The NestJS backend. Same function names as demo.ts, so the pages never know the difference. */
export * from "@/resources/catalog/service/catalog.service";
export * from "@/resources/user/service/user.service";
export * from "@/resources/site/service/site.service";
export * from "@/resources/camera/service/camera.service";
export * from "@/resources/rule/service/rule.service";
export * from "@/resources/incident/service/incident.service";
export * from "@/resources/alert/service/alert.service";
export * from "@/resources/media/service/media.service";
export * from "@/resources/report/service/report.service";
export * from "@/resources/device/service/device.service";
export * from "@/resources/conversation/service/conversation.service";
export * from "@/resources/billing/service/billing.service";
export * from "@/resources/support/service/support.service";
export * from "@/resources/admin/service/admin.service";

export { allIds } from "./demo"; // only used at build time
