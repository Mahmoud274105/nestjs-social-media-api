import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1776137556831 implements MigrationInterface {
    name = 'InitialSchema1776137556831'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "posts" ("id" SERIAL NOT NULL, "title" character varying(255) NOT NULL, "content" text NOT NULL, "published" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "score" integer NOT NULL DEFAULT '0', "upVotes" integer NOT NULL DEFAULT '0', "downVotes" integer NOT NULL DEFAULT '0', "owner_id" integer NOT NULL, CONSTRAINT "PK_2829ac61eff60fcec60d7274b9e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_b1af88132324949129771c184a" ON "posts" ("owner_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_9848bf24577f142a27e23d1ab0" ON "posts" ("created_at", "published") `);
        await queryRunner.query(`CREATE TABLE "users" ("id" SERIAL NOT NULL, "name" character varying(20) NOT NULL, "email" character varying(255) NOT NULL, "password" character varying(80) NOT NULL, "age" smallint NOT NULL, "phone_number" character varying(20), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "role" "public"."users_role_enum" NOT NULL DEFAULT 'user', "profileImage" character varying, "deleted_at" TIMESTAMP, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "UQ_17d1817f241f10a3dbafb169fd2" UNIQUE ("phone_number"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_073999dfec9d14522f0cf58cd6" ON "users" ("deleted_at") `);
        await queryRunner.query(`CREATE TABLE "votes" ("id" SERIAL NOT NULL, "value" smallint NOT NULL, "user_id" integer, "post_id" integer, CONSTRAINT "UQ_15600df41b6039e5e222592eaef" UNIQUE ("user_id", "post_id"), CONSTRAINT "CHK_bdbfcd1fc91188a51eb073505d" CHECK ("value" = 1 OR "value" = -1), CONSTRAINT "PK_f3d9fd4a0af865152c3f59db8ff" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "posts" ADD CONSTRAINT "FK_b1af88132324949129771c184af" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "votes" ADD CONSTRAINT "FK_27be2cab62274f6876ad6a31641" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "votes" ADD CONSTRAINT "FK_18499a5b9b4cf71093f7b7f79f8" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "votes" DROP CONSTRAINT "FK_18499a5b9b4cf71093f7b7f79f8"`);
        await queryRunner.query(`ALTER TABLE "votes" DROP CONSTRAINT "FK_27be2cab62274f6876ad6a31641"`);
        await queryRunner.query(`ALTER TABLE "posts" DROP CONSTRAINT "FK_b1af88132324949129771c184af"`);
        await queryRunner.query(`DROP TABLE "votes"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_073999dfec9d14522f0cf58cd6"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_9848bf24577f142a27e23d1ab0"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b1af88132324949129771c184a"`);
        await queryRunner.query(`DROP TABLE "posts"`);
    }

}
