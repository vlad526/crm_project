import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CreateCommentDto } from './models/create-comment.dto';
import { UserEntity } from '../../database/entities/user.entity';
import { CurrentUser } from '../../common/decorators/user.decorator';
import { AuthGuard } from '@nestjs/passport';
import { CommentsService } from './services/comments.service';

@Controller('orders')
@UseGuards(AuthGuard('jwt'))
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post(':orderId/comments')
  addCommentToOrder(
    @Param('orderId', ParseIntPipe) orderId: number,
    @CurrentUser() user: UserEntity,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.addCommentToOrder(String(orderId), user, dto);
  }

  @Get(':orderId/comments')
  getCommentsByOrder(@Param('orderId', ParseIntPipe) orderId: number) {
    return this.commentsService.getCommentsByOrder(String(orderId));
  }
}