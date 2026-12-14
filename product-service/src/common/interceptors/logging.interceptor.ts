import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const http = context.switchToHttp();
    const { method, url } = http.getRequest();
    const start = Date.now();

    return next.handle().pipe(
      tap({
        next: () =>
          this.logger.log(`${method} ${url} ${http.getResponse().statusCode} - ${Date.now() - start}ms`),
        error: (err) =>
          this.logger.warn(`${method} ${url} ${err.status ?? 500} - ${Date.now() - start}ms`),
      }),
    );
  }
}