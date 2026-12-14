import {
  Injectable, CanActivate, ExecutionContext,
  UnauthorizedException, ServiceUnavailableException,
} from '@nestjs/common';

const USER_SERVICE_URL = process.env.USER_SERVICE_URL ?? 'http://localhost:3001';

@Injectable()
export class UserExistsGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const userId = context.switchToHttp().getRequest().headers['x-user-id'];
    if (!/^\d+$/.test(userId ?? '')) {
      throw new UnauthorizedException('Header x-user-id wajib diisi dengan angka');
    }

    // Komunikasi antar service: Product Service memanggil User Service via HTTP
    let status: number;
    try {
      const res = await fetch(`${USER_SERVICE_URL}/users/${userId}`);
      status = res.status;
    } catch {
      throw new ServiceUnavailableException('User Service tidak dapat dihubungi');
    }

    if (status === 404) {
      throw new UnauthorizedException(`User dengan ID ${userId} tidak terdaftar`);
    }
    if (status !== 200) {
      throw new ServiceUnavailableException('User Service sedang bermasalah');
    }
    return true;
  }
}