import { IsString, MaxLength, MinLength } from 'class-validator';

export class JoinLeagueDto {
  @IsString({ message: "Le code d'invitation est obligatoire." })
  @MinLength(4, { message: "Le code d'invitation est invalide." })
  @MaxLength(16, { message: "Le code d'invitation est invalide." })
  code!: string;
}
