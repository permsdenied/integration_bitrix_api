import { IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class UpdateCommentDto {
    @ApiProperty({ example: 'Обновленный текст комментария', description: 'Новый текст комментария' })
    @IsString()
    comment: string;
}
