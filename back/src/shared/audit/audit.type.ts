import { AuditAction, AuditEntityType } from "../../../generated/prisma/enums";

export interface AuditResponse {
  id: string;
  userId: string | null;
  entityType: AuditEntityType;
  entityId: string;
  action: AuditAction;
  oldData: Record<string, unknown> | null;
  newData: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: Date;

  user: {
    id: string;
    firstName: string;
    lastName: string;
  } | null;
}

export interface AuditListResponse {
  data: AuditResponse[];
  total: number;
}
