import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateLeagueDto {
  @IsString({ message: 'Le nom de la ligue est obligatoire.' })
  @MinLength(3, { message: 'Le nom de la ligue doit contenir au moins 3 caractères.' })
  @MaxLength(60, { message: 'Le nom de la ligue ne peut pas dépasser 60 caractères.' })
  name!: string;
}
