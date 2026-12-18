import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class SetResultDto {
  @Type(() => Number)
  @IsInt({ message: 'Le score final à domicile doit être un nombre entier.' })
  @Min(0, { message: 'Le score final à domicile ne peut pas être négatif.' })
  @Max(99, { message: 'Le score final à domicile ne peut pas dépasser 99.' })
  homeScore!: number;

  @Type(() => Number)
  @IsInt({ message: "Le score final à l'extérieur doit être un nombre entier." })
  @Min(0, { message: "Le score final à l'extérieur ne peut pas être négatif." })
  @Max(99, { message: "Le score final à l'extérieur ne peut pas dépasser 99." })
  awayScore!: number;
}
