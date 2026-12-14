import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!roles) return true; // route tanpa @Roles() bebas diakses

    // Simulasi otorisasi: role dibaca dari header x-user-role
    const role = context.switchToHttp().getRequest().headers['x-user-role'];
    if (!roles.includes(role)) {
      throw new ForbiddenException(`Akses ditolak. Header x-user-role harus: ${roles.join(', ')}`);
    }
    return true;
  }
}