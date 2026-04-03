import { Generated, ColumnType } from 'kysely';

export interface Database {
  user: UserTable;
  game: GameTable;
  review: ReviewTable;
  list: ListTable;
  list_games: ListGamesTable;
  follow: FollowTable;
  notification: NotificationTable;
  feed: FeedTable;
  review_like: ReviewLikeTable;
}

export interface UserTable {
  id: Generated<number>;
  username: string;
  email: string;
  password_hash: string;
  avatar_url: string | null;
  role: Generated<string>;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface GameTable {
  id: Generated<number>;
  name: string;
  description: string | null;
  genre: string | null;
  release_date: Date | null;
  image_url: string | null;
  created_at: Generated<Date>;
}

export interface ReviewTable {
  id: Generated<number>;
  user_id: number;
  game_id: number;
  rating: number;
  comment: string | null;
  created_at: Generated<Date>;
}

export interface ListTable {
  id: Generated<number>;
  user_id: number;
  name: string;
  created_at: Generated<Date>;
}

export interface ListGamesTable {
  list_id: number;
  game_id: number;
}

export interface FollowTable {
  follower_id: number;
  following_id: number;
  created_at: Generated<Date>;
}

export interface NotificationTable {
  id: Generated<number>;
  user_id: number;
  type: string;
  reference_id: number | null;
  read: Generated<boolean>;
  created_at: Generated<Date>;
}

export interface FeedTable {
  id: Generated<number>;
  user_id: number;
  actor_id: number;
  type: string;
  reference_id: number | null;
  created_at: Generated<Date>;
}

export interface ReviewLikeTable {
  user_id: number;
  review_id: number;
  created_at: Generated<Date>;
}
