/** Status vocabularies shared by the customer app and admin (mirror the Prisma enums). */
export type StageStatus =
  | "NOT_STARTED"
  | "PENDING"
  | "IN_PROGRESS"
  | "UNDER_REVIEW"
  | "WAITING_FOR_CLIENT"
  | "WAITING_FOR_AUTHORITY"
  | "COMPLETED"
  | "ON_HOLD"
  | "REJECTED";

export type DocStatus = "PENDING" | "UPLOADED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "EXPIRED";
