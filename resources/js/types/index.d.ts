export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string;
}

export type PageProps<T extends Record<string, unknown> = Record<string, unknown>> = T & {
    auth: {
        user: User;
    };
};

export interface Movie {
    id: number;
    title: string;
    description: string;
    director: string;
    starring: string;
    duration: string;
    poster: string;
    price: number | string;
    genre: string;
    featured: boolean;
    rating: string;
    start_date: string;
    end_date: string;
    showtimes?: Showtime[];
    image?: string; // from useDashboard hook
}

export interface Screen {
    id: number;
    name: string;
    rows: number;
    columns: number;
}

export interface Showtime {
    id: number;
    movie_id: number;
    screen_id: number;
    start_time: string;
    price: number | string;
    duration_minutes: number;
    movie?: Movie;
    screen?: Screen;
}