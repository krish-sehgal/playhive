export interface IUser {
    email: string;
    name: string;
    profilePicture?: string;
    fav_games?: {
        name: string;
        level: number;
    }[];
    createdAt?: Date;
    updatedAt?: Date;
}