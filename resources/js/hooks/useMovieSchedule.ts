import { useMemo } from 'react';

type DateItem = { day: string; date: number; fullDate: string };
type ShowTime = { time: string; format: string };

export function useMovieSchedule(movie: any): { dates: DateItem[]; showTimes: ShowTime[] } {
    const dates = useMemo<DateItem[]>(() => {
        if (!movie || !movie.start_date || !movie.end_date) return [];
        const start = new Date(movie.start_date);
        const end = new Date(movie.end_date);
        const arr: DateItem[] = [];
        for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
            const d = new Date(dt);
            arr.push({ day: d.toLocaleDateString('en-US', { weekday: 'short' }), date: d.getDate(), fullDate: d.toISOString().slice(0, 10) });
        }
        return arr;
    }, [movie]);

    const showTimes = useMemo<ShowTime[]>(() => {
        if (Array.isArray(movie?.showtimes)) {
            return movie.showtimes.map((t: string) => ({ time: t, format: t }));
        }
        return [{ time: '20:00', format: '20:00' }];
    }, [movie]);

    return { dates, showTimes };
}

export default useMovieSchedule;
