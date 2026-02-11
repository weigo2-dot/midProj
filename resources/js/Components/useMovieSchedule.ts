import { useMemo } from 'react';

export function useMovieSchedule(movie: any) {
    const dates = useMemo(() => {
        if (!movie?.start_date || !movie?.end_date) {
            const today = new Date();
            return Array.from({ length: 7 }, (_, i) => {
                const d = new Date(today);
                d.setDate(today.getDate() + i);
                return {
                    day: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
                    date: d.getDate(),
                    fullDate: d.toISOString().split('T')[0]
                };
            });
        }

        const datesList = [];
        const [startYear, startMonth, startDay] = movie.start_date.split('-').map(Number);
        const [endYear, endMonth, endDay] = movie.end_date.split('-').map(Number);
        
        const currentDate = new Date(startYear, startMonth - 1, startDay);
        const endDate = new Date(endYear, endMonth - 1, endDay);

        while (currentDate <= endDate) {
            datesList.push({
                day: currentDate.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
                date: currentDate.getDate(),
                fullDate: `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`
            });
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return datesList;
    }, [movie]);

    const showTimes = useMemo(() => {
        if (!movie?.duration) {
            return [
                { time: '10:00', format: '2D' },
                { time: '12:30', format: '2D' },
                { time: '15:00', format: '3D' },
                { time: '17:30', format: '3D' },
                { time: '20:00', format: '3D' },
                { time: '22:30', format: '3D' },
            ];
        }

        const durationStr = String(movie.duration);
        let durationMinutes = 120;
        const numbers = durationStr.match(/\d+/g);
        if (numbers) {
            durationMinutes = durationStr.toLowerCase().includes('h') 
                ? parseInt(numbers[0]) * 60 + (numbers[1] ? parseInt(numbers[1]) : 0)
                : parseInt(numbers[0]);
        }

        const times = [];
        let currentTime = 10 * 60; // 10:00 AM
        const endTime = 23 * 60; // 11:00 PM

        while (currentTime < endTime) {
            const h = Math.floor(currentTime / 60);
            const m = currentTime % 60;
            times.push({
                time: `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`,
                format: h >= 18 ? '3D' : '2D'
            });
            currentTime += durationMinutes + 30; // Duration + 30min break
        }
        return times;
    }, [movie]);

    return { dates, showTimes };
}