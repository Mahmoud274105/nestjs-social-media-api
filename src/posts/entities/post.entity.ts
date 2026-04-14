import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
    OneToMany,
} from "typeorm";

import { User } from "../../users/entities/user.entity";
import { Vote } from "../../votes/entities/vote.entity";

@Entity("posts")
@Index(["created_at", "published"])
export class Post {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ length: 255 })
    title!: string;

    @Column({ type: "text" })
    content!: string;

    @Column({ default: true })
    published!: boolean;

    @CreateDateColumn({ type: "timestamptz" })
    created_at!: Date;

    @Column({ default: 0 })
    score!: number;

    @Column({ default: 0 })
    upVotes!: number;

    @Column({ default: 0 })
    downVotes!: number;

    @ManyToOne(() => User, { nullable: false, onDelete: "CASCADE" })
    @JoinColumn({ name: "owner_id" })
    @Index()
    owner!: User;

    @OneToMany(() => Vote, (vote) => vote.post)
    votes!: Vote[];
}
