import { MigrationInterface, QueryRunner } from "typeorm";

export class TokensTextColumns1798206562242 implements MigrationInterface {
    name = 'TokensTextColumns1798206562242'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`tokens\` MODIFY \`accessToken\` text NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`tokens\` MODIFY \`refreshToken\` text NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`tokens\` MODIFY \`refreshToken\` varchar(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`tokens\` MODIFY \`accessToken\` varchar(255) NOT NULL`);
    }

}