import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: "L'adresse e-mail n'est pas valide." })
  @MaxLength(180, { message: "L'adresse e-mail est trop longue." })
  email!: string;

  @IsString({ message: 'Le pseudo est obligatoire.' })
  @MinLength(2, { message: 'Le pseudo doit contenir au moins 2 caractères.' })
  @MaxLength(40, { message: 'Le pseudo ne peut pas dépasser 40 caractères.' })
  name!: string;

  @IsString({ message: 'Le mot de passe est obligatoire.' })
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères.' })
  @MaxLength(72, { message: 'Le mot de passe ne peut pas dépasser 72 caractères.' })
  password!: string;
}
