import { IsISO8601, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateMatchDto {
  @IsString({ message: "L'équipe à domicile est obligatoire." })
  @MinLength(2, { message: "Le nom de l'équipe à domicile est trop court." })
  @MaxLength(60, { message: "Le nom de l'équipe à domicile est trop long." })
  homeTeam!: string;

  @IsString({ message: "L'équipe à l'extérieur est obligatoire." })
  @MinLength(2, { message: "Le nom de l'équipe à l'extérieur est trop court." })
  @MaxLength(60, { message: "Le nom de l'équipe à l'extérieur est trop long." })
  awayTeam!: string;

  @IsISO8601({}, { message: "La date du coup d'envoi doit être une date ISO 8601 valide." })
  kickoffAt!: string;

  @IsOptional()
  @IsString({ message: 'La compétition doit être du texte.' })
  @MaxLength(60, { message: 'La compétition ne peut pas dépasser 60 caractères.' })
  competition?: string;
}
