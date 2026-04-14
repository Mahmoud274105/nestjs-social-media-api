import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    Unique,
    Check,
} from "typeorm";

import { User } from "../../users/entities/user.entity";
import { Post } from "../../posts/entities/post.entity";

@Entity("votes")
@Unique(["user", "post"])
export class Vote {
    @PrimaryGeneratedColumn()
    id!: number;
    @Check(`"value" = 1 OR "value" = -1`)
    @Column({ type: "smallint" })
    value!: number;

    @ManyToOne(() => User, { onDelete: "CASCADE" })
    @JoinColumn({ name: "user_id" })
    user!: User;

    @ManyToOne(() => Post, { onDelete: "CASCADE" })
    @JoinColumn({ name: "post_id" })
    post!: Post;
}
