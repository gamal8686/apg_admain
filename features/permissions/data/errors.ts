export type PermissionsDataErrorCode =
  | "not-configured"
  | "unsafe-key"
  | "invalid-public-key"
  | "unverified-access"
  | "unauthenticated"
  | "not-system-admin"
  | "read-denied"
  | "read-failed";

export class PermissionsDataError extends Error {
  constructor(
    public readonly code: PermissionsDataErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "PermissionsDataError";
  }
}
