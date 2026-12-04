import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIndexesAndActionTokenText1793808932917
  implements MigrationInterface
{
  name = 'AddIndexesAndActionTokenText1793808932917';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` MODIFY \`actionToken\` text NULL`,
    );
    await queryRunner.query(`CREATE INDEX \`IDX_orders_name\` ON \`orders\` (\`name\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_orders_surname\` ON \`orders\` (\`surname\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_orders_email\` ON \`orders\` (\`email\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_orders_phone\` ON \`orders\` (\`phone\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_orders_age\` ON \`orders\` (\`age\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_orders_course\` ON \`orders\` (\`course\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_orders_course_format\` ON \`orders\` (\`course_format\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_orders_course_type\` ON \`orders\` (\`course_type\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_orders_created_at\` ON \`orders\` (\`created_at\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_orders_status\` ON \`orders\` (\`status\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_orders_sum\` ON \`orders\` (\`sum\`)`);
    await queryRunner.query(`CREATE INDEX \`IDX_orders_alreadyPaid\` ON \`orders\` (\`alreadyPaid\`)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX \`IDX_orders_alreadyPaid\` ON \`orders\``);
    await queryRunner.query(`DROP INDEX \`IDX_orders_sum\` ON \`orders\``);
    await queryRunner.query(`DROP INDEX \`IDX_orders_status\` ON \`orders\``);
    await queryRunner.query(`DROP INDEX \`IDX_orders_created_at\` ON \`orders\``);
    await queryRunner.query(`DROP INDEX \`IDX_orders_course_type\` ON \`orders\``);
    await queryRunner.query(`DROP INDEX \`IDX_orders_course_format\` ON \`orders\``);
    await queryRunner.query(`DROP INDEX \`IDX_orders_course\` ON \`orders\``);
    await queryRunner.query(`DROP INDEX \`IDX_orders_age\` ON \`orders\``);
    await queryRunner.query(`DROP INDEX \`IDX_orders_phone\` ON \`orders\``);
    await queryRunner.query(`DROP INDEX \`IDX_orders_email\` ON \`orders\``);
    await queryRunner.query(`DROP INDEX \`IDX_orders_surname\` ON \`orders\``);
    await queryRunner.query(`DROP INDEX \`IDX_orders_name\` ON \`orders\``);
    await queryRunner.query(
      `ALTER TABLE \`users\` MODIFY \`actionToken\` varchar(255) NULL`,
    );
  }
}