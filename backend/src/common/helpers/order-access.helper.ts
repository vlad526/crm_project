import { ForbiddenException } from '@nestjs/common';
import { OrderEntity } from '../../database/entities/order.entity';
import { UserEntity } from '../../database/entities/user.entity';

export function assertOrderAccess(
  order: OrderEntity,
  currentUser: UserEntity,
  message = 'This application is already assigned to another manager',
): void {
  if (order.manager && Number(order.manager.id) !== Number(currentUser.id)) {
    throw new ForbiddenException(message);
  }
}