import { IsNumber, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateCommentDto {

    @ApiProperty({ example: 456, description: 'ID автора комментария' })
    @IsNumber()
    authorId: number;

    @ApiProperty({ example: 'Комментарий к задаче', description: 'Текст комментария' })
    @IsString()
    comment: string;
}
