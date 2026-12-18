import { IsEmail, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: "L'adresse e-mail n'est pas valide." })
  @MaxLength(180, { message: "L'adresse e-mail est trop longue." })
  email!: string;

  @IsString({ message: 'Le mot de passe est obligatoire.' })
  @MaxLength(72, { message: 'Le mot de passe ne peut pas dépasser 72 caractères.' })
  password!: string;
}
