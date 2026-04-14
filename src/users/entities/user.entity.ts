import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    OneToMany,
    DeleteDateColumn,
    Index,
} from "typeorm";
import { Exclude } from "class-transformer";

import { Post } from "../../posts/entities/post.entity";
import { Role } from "../../common/enums/role.enum";

@Entity("users")
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ length: 20 })
    name!: string;

    @Column({ unique: true, length: 255 })
    email!: string;

    @Column({ length: 80 })
    @Exclude()
    password!: string;

    @Column({ type: "smallint" })
    age!: number;

    @Column({ nullable: true, unique: true, length: 20 })
    phone_number!: string;

    @CreateDateColumn({ type: "timestamptz" })
    created_at!: Date;

    @Column({
        type: "enum",
        enum: Role,
        default: Role.USER,
    })
    role!: Role;

    @Column({ nullable: true })
    profileImage!: string;

    @OneToMany(() => Post, (post) => post.owner)
    posts!: Post[];

    @Index()
    @DeleteDateColumn()
    deleted_at!: Date | null;
}
