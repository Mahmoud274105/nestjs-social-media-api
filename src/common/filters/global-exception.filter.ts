import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from "@nestjs/common";
import { Request, Response } from "express";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(GlobalExceptionFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        const isHttpException = exception instanceof HttpException;
        const status = isHttpException
            ? exception.getStatus()
            : HttpStatus.INTERNAL_SERVER_ERROR;

        let errorMessage: string | string[] = "Internal Server Error";

        if (isHttpException) {
            const exceptionResponse = exception.getResponse();
            if (typeof exceptionResponse === "string") {
                errorMessage = exceptionResponse;
            } else if (
                typeof exceptionResponse === "object" &&
                exceptionResponse !== null
            ) {
                const responseObj = exceptionResponse as Record<
                    string,
                    unknown
                >;
                errorMessage =
                    (responseObj.message as string | string[]) ||
                    "Internal Server Error";
            }
        }
        this.logger.error(
            `[${request.method}] ${request.url} - Status: ${status} - Message: ${JSON.stringify(errorMessage)}`,
            exception instanceof Error
                ? exception.stack
                : "Unknown Stack Trace",
        );

        response.status(status).json({
            statusCode: status,
            message: Array.isArray(errorMessage)
                ? errorMessage[0]
                : errorMessage,
            error: isHttpException ? exception.name : "Internal Server Error",
            path: request.url,
            timestamp: new Date().toISOString(),
        });
    }
}
