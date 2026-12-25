import type { IApiError } from "../models/interfaces/IError/IApiError.ts";

export const getErrorMessage = (
  err: unknown,
  fallback = "Something went wrong"
): string => {
    if (typeof err === "string" && err.trim()) return err;

    if (typeof err === "object" && err !== null) {
        const errorObj = err as IApiError;
        const rawMessage = errorObj.messages || errorObj.message;

        if (Array.isArray(rawMessage) && rawMessage.length > 0) {
            return rawMessage.join(", ");
        }
        if (typeof rawMessage === "string" && rawMessage.trim()) {
            return rawMessage;
        }
    }

    return fallback;
};

export const getErrorStatus = (err: unknown): number | undefined => {
    if (typeof err === "object" && err !== null && "statusCode" in err) {
        const status = (err as IApiError).statusCode;
        return typeof status === "number" ? status : undefined;
    }
    return undefined;
};