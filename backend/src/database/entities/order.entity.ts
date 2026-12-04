import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TableNameEnum } from './enums/table-name.enum';
import { CoursesEnum } from './enums/courses.enum';
import { FormatsEnum } from './enums/formats.enum';
import { TypesEnum } from './enums/types.enum';
import { StatusesEnum } from './enums/statuses.enum';
import { UserEntity } from './user.entity';
import { GroupEntity } from './group.entity';
import { CommentEntity } from './comment.entity';

@Entity(TableNameEnum.ORDERS)
export class OrderEntity {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Index()
  @Column({ type: 'varchar', length: 25, nullable: true })
  name?: string;

  @Index()
  @Column({ type: 'varchar', length: 25, nullable: true })
  surname?: string;

  @Index()
  @Column({ type: 'varchar', length: 100, nullable: true, unique: false })
  email?: string;

  @Index()
  @Column({ type: 'varchar', length: 12, nullable: true })
  phone?: string;

  @Index()
  @Column({ type: 'int', nullable: true })
  age?: number;

  @Index()
  @Column({ type: 'varchar', length: 10, nullable: true })
  course?: CoursesEnum;

  @Index()
  @Column({ type: 'varchar', length: 15, nullable: true })
  course_format?: FormatsEnum;

  @Index()
  @Column({ type: 'varchar', length: 100, nullable: true })
  course_type?: TypesEnum;

  @Index()
  @CreateDateColumn({ type: 'datetime', nullable: true })
  created_at?: Date;

  @Index()
  @Column({ type: 'varchar', length: 15, nullable: true })
  status?: StatusesEnum;

  @Index()
  @Column({ type: 'int', nullable: true })
  sum?: number;

  @Index()
  @Column({ type: 'int', default: 0, nullable: true })
  alreadyPaid: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  utm?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  msg?: string;

  @ManyToOne(() => UserEntity, (user) => user.orders, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({
    name: 'manager_id',
    foreignKeyConstraintName: 'fk_orders_manager',
  })
  manager: UserEntity;

  @ManyToOne(() => GroupEntity, (group) => group.orders, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'group_id' })
  group: GroupEntity;

  @OneToMany(() => CommentEntity, (comment) => comment.order)
  comments: CommentEntity[];
}