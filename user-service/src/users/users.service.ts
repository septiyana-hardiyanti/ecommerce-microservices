import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { CreateUserDto, UserRole } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginDto } from './dto/login.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { ResourceNotFoundException } from '../common/exceptions/resource-not-found.exception';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  createdAt: Date;
}

@Injectable()
export class UsersService {
  // Database in-memory: data kembali ke awal setiap service di-restart
  private users: User[] = [
    {
      id: 1,
      name: 'Administrator',
      email: 'admin@example.com',
      password: 'admin12345', // Simulasi, seharusnya di-hash
      role: UserRole.ADMIN,
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  private toResponse(user: User): UserResponseDto {
    return plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true });
  }

  private findIndex(id: number): number {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) throw new ResourceNotFoundException('User', id);
    return index;
  }

  private checkEmail(email: string, ignoreId?: number): void {
    if (this.users.some((u) => u.email === email && u.id !== ignoreId)) {
      throw new ConflictException('Email sudah terdaftar');
    }
  }

  findAll(): UserResponseDto[] {
    return this.users.map((u) => this.toResponse(u));
  }

  findOne(id: number): UserResponseDto {
    return this.toResponse(this.users[this.findIndex(id)]);
  }

  create(dto: CreateUserDto): UserResponseDto {
    this.checkEmail(dto.email);
    const user: User = {
      id: this.nextId++,
      name: dto.name,
      email: dto.email,
      password: dto.password, // Simulasi, seharusnya di-hash
      role: dto.role ?? UserRole.USER,
      createdAt: new Date(),
    };
    this.users.push(user);
    return this.toResponse(user);
  }

  update(id: number, dto: UpdateUserDto): UserResponseDto {
    const index = this.findIndex(id);
    if (dto.email) this.checkEmail(dto.email, id);

    // Buang field yang tidak dikirim agar data lama tidak tertimpa undefined
    const changes = Object.fromEntries(Object.entries(dto).filter(([, v]) => v != null));
    this.users[index] = { ...this.users[index], ...changes };
    return this.toResponse(this.users[index]);
  }

  remove(id: number): void {
    this.users.splice(this.findIndex(id), 1);
  }

  login(dto: LoginDto) {
    const user = this.users.find((u) => u.email === dto.email && u.password === dto.password);
    if (!user) throw new UnauthorizedException('Email atau password salah');

    // Token simulasi (BUKAN JWT asli, tidak aman untuk produksi)
    const token = Buffer.from(`${user.id}:${user.role}:${Date.now()}`).toString('base64');
    return { token, user: this.toResponse(user) };
  }
}