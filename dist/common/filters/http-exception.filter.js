"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var GlobalExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let GlobalExceptionFilter = GlobalExceptionFilter_1 = class GlobalExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger(GlobalExceptionFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'An unexpected server error occurred.';
        let errorName = 'Internal Server Error';
        const extra = {};
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const res = exception.getResponse();
            if (typeof res === 'string') {
                message = res;
            }
            else if (typeof res === 'object' && res !== null) {
                const obj = res;
                if (Array.isArray(obj.message)) {
                    message = obj.message.join('; ');
                    extra.validationErrors = obj.message;
                }
                else if (typeof obj.message === 'string') {
                    message = obj.message;
                }
                if (typeof obj.error === 'string') {
                    errorName = obj.error;
                }
                for (const key of ['rowErrors', 'missing', 'required', 'details']) {
                    if (obj[key] !== undefined) {
                        extra[key] = obj[key];
                    }
                }
            }
            if (errorName === 'Internal Server Error' && status < 500) {
                errorName = common_1.HttpStatus[status] || 'Request Error';
            }
        }
        else if (exception instanceof Error) {
            this.logger.error(exception.message, exception.stack);
            if (exception.name === 'CastError') {
                status = common_1.HttpStatus.BAD_REQUEST;
                errorName = 'Bad Request';
                message = 'Invalid resource identifier format.';
            }
        }
        else {
            this.logger.error(`Unknown exception: ${String(exception)}`);
        }
        response.status(status).json({
            statusCode: status,
            error: errorName,
            message,
            ...extra,
            timestamp: new Date().toISOString(),
            path: request.url,
        });
    }
};
exports.GlobalExceptionFilter = GlobalExceptionFilter;
exports.GlobalExceptionFilter = GlobalExceptionFilter = GlobalExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], GlobalExceptionFilter);
//# sourceMappingURL=http-exception.filter.js.map