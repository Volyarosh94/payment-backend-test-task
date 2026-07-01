import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @IsString()
  brandId: string;

  @IsEmail()
  email: string;

  @IsString()
  password: string;
}
