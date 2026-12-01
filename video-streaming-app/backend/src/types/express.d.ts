declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                sessionid: string;
            };
        }
    }
}

export {};