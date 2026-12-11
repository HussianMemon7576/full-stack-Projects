export class ApiError extends Error {
    statusCode: number;
    data: null = null;
    success: boolean= false;
    errors: unknown[];
    stack!: string;

    constructor(statusCode: number,message: string = "Something went wrong",errors: unknown[] = [],stack: string = "") {
        super(message);
        this.statusCode = statusCode;
        this.errors = errors;

        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}