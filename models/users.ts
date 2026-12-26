import { Schema, model, models, type Model } from "mongoose";
import type { WatchlistEntry } from "@/types/tmdb";

export interface UserRecord {
  email: string;
  password?: string;
  image?: string;
  movies: WatchlistEntry[];
}

const filmSchema = new Schema<WatchlistEntry>({
  id: { type: String },
  watched: { type: Boolean },
});

const userSchema = new Schema<UserRecord>({
  email: { type: String, unique: true, required: [true, "Email is Required"] },
  password: { type: String },
  image: { type: String },
  movies: [filmSchema],
});

const User = (models.User as Model<UserRecord> | undefined) ?? model<UserRecord>("User", userSchema);

export default User;
