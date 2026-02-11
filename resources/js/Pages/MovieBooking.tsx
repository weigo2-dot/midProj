import React, { useState, useMemo, useEffect } from 'react';
import { Clock, Calendar, Star } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useMovieSchedule } from '@/hooks/useMovieSchedule';
import { useToast } from '@/hooks/useToast';
import { ToastContainer } from '@/Components/Toast';

type ShowTime = { time: string; format: string };

export default function MovieBooking({ movie, time }: { movie: any; time?: string }): JSX.Element {
	const { toasts, addToast, removeToast } = useToast();
	const user = usePage().props.auth?.user;
	const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
	const [selectedTime, setSelectedTime] = useState<string | null>(time || null);

	const { dates, showTimes: defaultShowTimes } = useMovieSchedule(movie);

	const [selectedDate, setSelectedDate] = useState<string | null>(null);

	// Debug: log server-provided showtimes and selected date so we can inspect shapes in the browser console
	if (process.env.NODE_ENV !== 'production') {
		console.log('MovieBooking: movie.showtimes', movie?.showtimes, 'selectedDate', selectedDate);
	}

	// Determine a default screen name (use first DB showtime's screen if available)
	const defaultScreenName = Array.isArray(movie?.showtimes) && movie.showtimes.length > 0 && movie.showtimes[0]?.screen?.name
		? movie.showtimes[0].screen.name
		: 'Screen 1';

	const showTimes = useMemo(() => {
		// Prefer explicit showtimes attached to the movie (from controller: load(['showtimes.screen']))
		if (Array.isArray(movie?.showtimes) && movie.showtimes.length > 0) {
			const filtered = movie.showtimes.filter((st: any) => {
				if (!selectedDate || !st?.start_time) return false;
				const s = String(st.start_time);
				return s.startsWith(selectedDate) || s.indexOf(selectedDate) !== -1;
			});

			if (filtered.length > 0) {
				return filtered
					.map((st: any) => {
						let timeStr = '';
						const raw = st.start_time;
						const date = new Date(raw);
						if (!isNaN(date.getTime())) {
							timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
						} else if (typeof raw === 'string' && raw.length >= 5) {
							// Fallback: take HH:MM from the string where possible
							timeStr = raw.slice(11, 16) || raw.slice(0,5);
						} else {
							timeStr = String(raw);
						}
						return {
							time: timeStr,
							format: st?.screen?.name ?? (typeof st?.format === 'string' && st.format ? st.format : defaultScreenName),
						};
					})
					.sort((a: any, b: any) => a.time.localeCompare(b.time));
			}
		}

		// Fallback to generated schedule — always label generated times with the default screen name
		return defaultShowTimes.map((t: any) => ({ time: t.time ?? String(t), format: defaultScreenName }));
	}, [movie, selectedDate, defaultShowTimes]);

	// Columns A-J horizontally, rows 1-10 vertically
	const columns = ['A','B','C','D','E','F','G','H','I','J'];
	const rowNumbers = Array.from({ length: 10 }, (_, i) => i + 1);

	// Seats taken for the currently selected show_time (fetched from server)
	const [takenSeats, setTakenSeats] = useState<string[]>([]);
	const [reservedBookings, setReservedBookings] = useState<any[]>([]);
	const [otherTakenMap, setOtherTakenMap] = useState<Record<string, any[]>>({});
	const [loadingSeats, setLoadingSeats] = useState(false);
	const [showReservationModal, setShowReservationModal] = useState(false);
	const [modalEntries, setModalEntries] = useState<any[]>([]);
	const [modalSeat, setModalSeat] = useState<string | null>(null);

	// Clear any locally-selected seats when the user switches date or time
	useEffect(() => {
		setSelectedSeats([]);
	}, [selectedDate, selectedTime]);

	useEffect(() => {
		if (!movie || !selectedTime || !selectedDate) {
			setTakenSeats([]);
			setReservedBookings([]);
			setOtherTakenMap({});
			setLoadingSeats(false);
			return;
		}

		const fetchTaken = async () => {
			setLoadingSeats(true);
			// clear stale maps immediately for instant UI feedback
			setTakenSeats([]);
			setReservedBookings([]);
			setOtherTakenMap({});
			try {
				const fullShowTime = `${selectedDate} ${selectedTime}:00`;
				const res = await fetch(`/movies/${movie.id}/showtimes/${encodeURIComponent(fullShowTime)}/reserved-seats`, {
					headers: { 'Accept': 'application/json' },
				});
				if (!res.ok) {
					setLoadingSeats(false);
					return setTakenSeats([]);
				}
				const data = await res.json();
				// If backend provided a flattened seat_map, use it (faster and authoritative)
				if (data.seat_map && typeof data.seat_map === 'object') {
					const seatStates = data.seat_map;
					const seatMapForFrontend: Record<string, any[]> = {};
					const takenByOthers: string[] = [];
					const myPending: string[] = [];
					for (const seatId of Object.keys(seatStates)) {
						const st = seatStates[seatId];
						const entries = (st.entries || []).map((e: any) => ({ ...e }));
						seatMapForFrontend[seatId] = entries;

						if (st.status === 'taken') {
							// If the approved/taken seat belongs to the current user, only pre-select it
							// when it is a genuinely pending (unpaid) reservation. If the booking
							// has `paid_at`, do not auto-select to avoid showing the Pay button.
							const mineEntry = entries.find((e: any) => !!e.mine);
							if (mineEntry) {
								if (!mineEntry.paid_at && mineEntry.status === 'pending') {
									myPending.push(seatId);
								}
							} else {
								takenByOthers.push(seatId);
							}
						} else if (st.status === 'reserved_by_other') {
							takenByOthers.push(seatId);
						} else if (st.status === 'reserved_by_me') {
							// For reserved_by_me, only pre-select if not paid yet
							const mineEntry = entries.find((e: any) => !!e.mine);
							if (mineEntry && !mineEntry.paid_at && mineEntry.status === 'pending') {
								myPending.push(seatId);
							}
						}
					}

					setReservedBookings(Array.isArray(data.bookings) ? data.bookings : []);
					setOtherTakenMap(seatMapForFrontend);
					setTakenSeats(Array.from(new Set(takenByOthers)));
					if (myPending.length > 0 && selectedSeats.length === 0) setSelectedSeats(Array.from(new Set(myPending)));
					setLoadingSeats(false);
					return;
				}


				const bookings = Array.isArray(data.bookings) ? data.bookings : [];
				setReservedBookings(bookings);

				// build a map of seat -> list of bookings that reserve it
				const seatMap: Record<string, any[]> = {};
				for (const b of bookings) {
					for (const s of b.seats || []) {
						if (!seatMap[s]) seatMap[s] = [];
						seatMap[s].push(b);
					}
				}
				setOtherTakenMap(seatMap);

				// seats taken by others for the currently selected show_time
				const takenByOthers: string[] = [];
				const myPending: string[] = [];
				for (const b of bookings) {
					if (!Array.isArray(b.seats)) continue;
					const isMine = !!b.mine;
					const matches = !!b.matches; // provided by backend
					for (const s of b.seats) {
						if (matches) {
							// approved bookings by anyone count as taken
							if (b.status === 'approved') {
								takenByOthers.push(s);
								continue;
							}

							// pending bookings: if mine, pre-select; else treat as taken
							if (isMine && b.status === 'pending' && !b.paid_at) {
								myPending.push(s);
							} else if (!isMine && b.status === 'pending') {
								takenByOthers.push(s);
							}
						}
					}
				}

				setTakenSeats(Array.from(new Set(takenByOthers)));
				// if user has pending seats for this showtime, mark them selected if none selected yet
				if ((myPending || []).length > 0 && selectedSeats.length === 0) {
					setSelectedSeats(Array.from(new Set(myPending)));
				}
			} catch (e) {
				console.error('failed to fetch reserved seats', e);
				setTakenSeats([]);
				setReservedBookings([]);
				setOtherTakenMap({});
			} finally {
				setLoadingSeats(false);
			}
		};

		fetchTaken();
	}, [movie, selectedTime, selectedDate]);


	// `movie` is provided by Inertia via server-side `MoviesController@booking`.

	const toggleSeat = (seatId: string) => {
		// if seat is taken for this show_time by others, block
		if (takenSeats.includes(seatId)) return;
		setSelectedSeats(prev => prev.includes(seatId) ? prev.filter(id => id !== seatId) : [...prev, seatId]);
	};

	const openReservationForSeat = (seatId: string) => {
		const entries = otherTakenMap[seatId] || [];
		// Only show the current user's reservations for this seat.
		let filtered = entries.filter((e: any) => (user ? e.user_id === user.id : !!e.mine));
		// If a date+time are selected, prefer entries that match that showtime
		if (selectedDate && selectedTime) {
			const hasMatch = filtered.some((e: any) => !!e.matches);
			if (hasMatch) filtered = filtered.filter((e: any) => !!e.matches);
		}
		setModalEntries(filtered);
		setModalSeat(seatId);
		setShowReservationModal(true);
	};

	const closeReservationModal = () => {
		setShowReservationModal(false);
		setModalEntries([]);
		setModalSeat(null);
	};

	const getSeatStatus = (seatId: string) => {
		const entries = otherTakenMap[seatId] || [];
		const matching = entries.filter((e: any) => !!e.matches);
		const nonMatching = entries.filter((e: any) => !e.matches);

		// If any matching booking belongs to the current user and is pending but already paid,
		// mark it as 'pending' so the user sees it's paid and awaiting approval.
		if (matching.some((e: any) => !!e.mine && e.status === 'pending' && !!e.paid_at)) return 'pending';

		// if user explicitly selected the seat locally, show selected
		if (selectedSeats.includes(seatId)) return 'selected';

		// If there are bookings for this exact selected show_time, prefer those
		if (matching.length > 0) {
			// if any matching booking belongs to the current user, show as selected (green)
			if (matching.some((e: any) => !!e.mine)) return 'selected';

			// otherwise, if there are matching bookings by others (pending or approved), treat as taken
			if (matching.some((e: any) => e.status === 'approved' || e.status === 'pending')) return 'taken';
		}

		// No matching bookings for the selected show_time; treat non-matching entries as available
		// (we no longer surface a special "other time" reserved state).

		return 'available';
	};

	const handleReserve = () => {
		if (!movie || selectedSeats.length === 0 || !selectedDate || !selectedTime) return;
		const total = (Number(movie?.price) || 0) * selectedSeats.length;
		const fullShow = `${selectedDate} ${selectedTime}:00`;
		router.post(route('bookings.store'), {
			movie_id: movie.id,
			seats: selectedSeats,
			total_price: total,
			show_time: fullShow,
		}, {
			onSuccess: () => addToast('Booking successful!', 'success'),
			onError: () => addToast('Booking failed. Please try again.', 'error'),
		});
	};

	const formatSelectedDate = (dateStr: string | null) => {
		if (!dateStr) return 'Select a date';
		const [year, month, day] = dateStr.split('-').map(Number);
		const date = new Date(year, month - 1, day);
		return date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
	};

	const formatDisplayTime = (timeRaw: string | null) => {
		if (!timeRaw) return '';
		const s = String(timeRaw);
		const m = s.match(/(\d{2}):(\d{2})/);
		if (!m) return s;
		let h = parseInt(m[1], 10);
		const min = m[2];
		const ampm = h >= 12 ? 'PM' : 'AM';
		h = h % 12 || 12;
		return `${h}:${min} ${ampm}`;
	};

	return (
		<AuthenticatedLayout
			
		>
			<Head title="Movie Booking" />
			<ToastContainer toasts={toasts} removeToast={removeToast} />

			<style>{`
				@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');
				.booking-container * { font-family: 'Inter', sans-serif; }
				.mono { font-family: 'JetBrains Mono', monospace; }
				.seat { transition: all 0.2s cubic-bezier(0.4,0,0.2,1); position: relative; }
				.seat:hover:not(.taken) { transform: scale(1.1); }
				.seat.selected { box-shadow: 0 0 12px rgba(16,185,129,0.6); }
				.screen-curve { border-radius: 50%; transform: perspective(400px) rotateX(-2deg); }
			`}</style>

			<div className="booking-container py-6 bg-transparent">
				{/* Debug badge showing which file rendered this page */}
				<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
					<div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
						<div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg p-5">
							<div className="relative rounded-lg overflow-hidden mb-5 group h-[420px]">
										<img src={movie?.image || '/images/placeholder.svg'} alt={movie?.title || 'Movie Poster'} className="w-full h-full object-cover" />
										<div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"></div>
										<div className="absolute inset-0 flex items-center justify-center">
											<div className="w-16 h-16 rounded-full bg-red-500/90 hover:bg-red-600 transition-all cursor-pointer flex items-center justify-center shadow-xl">
												<div className="w-0 h-0 border-t-[12px] border-t-transparent border-l-[18px] border-l-white border-b-[12px] border-b-transparent ml-1"></div>
											</div>
										</div>
										<div className="absolute top-4 left-4 right-4">
											<h3 className="text-lg font-bold text-white tracking-wide">{movie?.title || 'Now Showing'}</h3>
										</div>
									</div>

							<div className="space-y-3 text-sm">
								<div>
									<p className="text-gray-400 text-xs mb-1">Director</p>
									<p className="text-white font-medium">{movie?.director || 'Unknown'}</p>
								</div>
								<div>
									<p className="text-gray-400 text-xs mb-1">Starring</p>
									<p className="text-white font-medium">{movie?.starring || 'Unknown'}</p>
								</div>
								<div>
									<p className="text-gray-400 text-xs mb-1">Genre</p>
									<p className="text-white font-medium">{movie?.genre || 'Unknown'}</p>
								</div>

								<div>
									<p className="text-gray-400 text-xs mb-1">Rating</p>
									<div className="flex items-center gap-1">
										<Star className="w-3 h-3 text-yellow-400" fill="currentColor" />
										<p className="text-white font-medium">{movie?.rating || 'N/A'}</p>
									</div>
								</div>

								{movie?.description && (
									<div>
										<p className="text-gray-400 text-xs mb-1">Synopsis</p>
										<p className="text-gray-300 text-sm leading-relaxed">{movie.description}</p>
									</div>
								)}

								<div className="mt-3">
									<button
												onClick={() => {
													// Filter to current user's reservations by explicit user_id check.
													let mine = (reservedBookings || []).filter((b: any) => user ? b.user_id === user.id : !!b.mine);
													if (selectedDate && selectedTime) {
														mine = mine.filter((b: any) => !!b.matches);
													}
													setModalEntries(mine);
													setModalSeat(null);
													setShowReservationModal(true);
												}}
										className="w-full text-xs px-3 py-2 rounded bg-slate-700/60 text-slate-200 hover:bg-slate-700"
									>
										View reservations
									</button>
									{selectedSeats.length > 0 && selectedDate && selectedTime && (
										<button onClick={handleReserve} className="mt-3 w-full bg-emerald-500 hover:bg-emerald-600 rounded-lg p-3 transition-all group flex items-center justify-between shadow-lg shadow-emerald-500/30">
											<div className="text-left">
												<p className="text-xs text-emerald-100 mb-1">Selected seats: {selectedSeats.length}</p>
												<p className="text-lg font-bold text-white">PHP {(selectedSeats.length * (Number(movie?.price) || 12)).toFixed(2)}</p>
											</div>
											<div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-all">
												<span className="text-white text-lg">→</span>
											</div>
										</button>
									)}
								</div>
							</div>
						</div>

						{/* Pay / Reserve button visually below poster but kept inside the left column to avoid creating a new grid row */}

						{showReservationModal && (
							<div className="fixed inset-0 z-50 flex items-center justify-center">
								<div className="absolute inset-0 bg-black/60" onClick={closeReservationModal}></div>
								<div className="relative bg-slate-900 rounded-lg p-6 w-[min(90%,640px)] max-h-[80vh] overflow-auto border border-slate-700">
										<div className="flex items-center justify-between mb-2">
											<h3 className="text-lg font-semibold text-white">Reservations for {modalSeat ?? 'All'}</h3>
											<button onClick={closeReservationModal} className="text-sm text-slate-300">Close</button>
										</div>
										<div className="text-sm text-slate-400 mb-4">
											<span className="mr-3">Selected: {formatSelectedDate(selectedDate)}</span>
											<span>{formatDisplayTime(selectedTime)}</span>
										</div>
									<table className="w-full text-sm text-left">
										<thead>
											<tr className="text-slate-400">
												<th className="py-2">Seat(s)</th>
												<th className="py-2">Date</th>
												<th className="py-2">Time</th>
												<th className="py-2">Status</th>
												<th className="py-2">Owner</th>
												<th className="py-2">Action</th>
											</tr>
										</thead>
										<tbody>
											{modalEntries.length === 0 ? (
												<tr><td colSpan={5} className="py-4 text-slate-400">No reservations found.</td></tr>
											) : (
												modalEntries.map((e: any, idx: number) => {
													const raw = e.show_time ?? e.start_time ?? null;
													let datePart: string | null = null;
													let timePart: string | null = null;
													if (raw) {
														const s = String(raw);
														const mDate = s.match(/(\d{4}-\d{2}-\d{2})/);
														datePart = mDate ? mDate[1] : null;
														const mTime = s.match(/(\d{2}:\d{2})/);
														timePart = mTime ? mTime[1] : null;
													}
													return (
														<tr key={idx} className="border-t border-slate-800">
															<td className="py-2 text-slate-200">{e.seats ? (Array.isArray(e.seats) ? e.seats.join(', ') : String(e.seats)) : modalSeat}</td>
															<td className="py-2 text-slate-200">{datePart ? formatSelectedDate(datePart) : 'N/A'}</td>
															<td className="py-2 text-slate-200">{timePart ? formatDisplayTime(timePart) : ''}</td>
															{(() => {
																const isPaidPending = e.status === 'pending' && !!e.paid_at;
																const cls = `py-2 ${e.matches ? 'text-emerald-300' : isPaidPending ? 'text-yellow-300' : (!e.matches && e.status === 'pending' ? 'text-orange-300' : 'text-slate-200')}`;
																const txt = e.matches ? 'Selected' : (isPaidPending ? 'Pending' : (e.status ?? 'Other'));
																return <td className={cls}>{txt}</td>;
															})()}
															<td className={`py-2 ${e.mine ? 'text-emerald-100 font-semibold' : 'text-slate-200'}`}>{e.mine ? 'You' : (e.user_id ? `User ${e.user_id}` : '—')}</td>
															<td className="py-2">
																{(e.mine || (user && e.user_id === user.id)) && e.status !== 'cancelled' && e.status !== 'cancellation_requested' && (
																	<button
																		onClick={() => {
																			if (confirm('Are you sure you want to cancel this reservation?')) {
																				router.post(route('bookings.cancel', e.id), {}, {
																					onSuccess: () => {
																						closeReservationModal();
																						addToast('Cancellation requested successfully.', 'success');
																					},
																					onError: () => addToast('Failed to cancel reservation.', 'error'),
																				});
																			}
																		}}
																		className="text-xs text-red-400 hover:text-red-300 underline"
																	>
																		Cancel
																	</button>
																)}
															</td>
														</tr>
													);
												})
											)}
										</tbody>
									</table>
								</div>
							</div>
						)}
						<div className="space-y-6">
								<div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg p-4">
								<div className="flex items-center justify-between">
									<div>
										<h2 className="text-2xl font-bold text-white mb-1">{movie ? movie.title : 'Loading...'}</h2>
										<p className="text-gray-400 text-sm">{formatSelectedDate(selectedDate)}</p>
									</div>
									<div className="flex items-center gap-4">
										<div className="flex items-center gap-1 text-gray-300">
											<Clock className="w-4 h-4" />
											<span className="text-sm">{movie?.duration || 'N/A'}</span>
										</div>
										{movie?.content_rating && (
											<div className="px-3 py-1 rounded-md bg-gray-700 text-white text-xs font-bold border border-gray-600">{movie.content_rating}</div>
										)}
									</div>
								</div>
							</div>

							<div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg p-5">
								<div className="mb-5">
									<h4 className="text-xs text-slate-400 mb-3 uppercase tracking-wider">Select Date</h4>
									<div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
									{dates.map(({ day, date, fullDate }) => (
										<button key={fullDate} onClick={() => setSelectedDate(fullDate)} className={`py-2.5 rounded-md transition-all text-center ${selectedDate === fullDate ? 'bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-500/30' : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'}`}>
											<div className="text-[10px] uppercase opacity-80 mb-0.5">{day}</div>
											<div className="text-lg font-bold">{date}</div>
										</button>
									))}
									</div>
								</div>

								<div>
									<h4 className="text-xs text-slate-400 mb-3 uppercase tracking-wider">Show Time</h4>
									<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
										{showTimes.map((st: any, idx: number) => {
											const raw = (typeof st === 'string') ? st : st?.time ?? st?.start_time ?? st;
											// Robustly resolve format/screen label to a string
											let formatVal: any = undefined;
											const candidateFormat = (typeof st === 'string') ? undefined : st?.format;
											if (typeof candidateFormat === 'string') {
												formatVal = candidateFormat;
											} else if (candidateFormat && typeof candidateFormat === 'object') {
												formatVal = candidateFormat.name ?? JSON.stringify(candidateFormat);
											} else if (typeof st?.screen === 'string') {
												formatVal = st.screen;
											} else if (st?.screen && typeof st.screen === 'object') {
												formatVal = st.screen.name ?? JSON.stringify(st.screen);
											} else {
												formatVal = defaultScreenName || '';
											}
											const extractTime = (val: any) => {
												if (!val && val !== 0) return '';
												if (typeof val === 'string') {
													const d = new Date(val);
													if (!isNaN(d.getTime())) return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
													const m = val.match(/(\d{2}:\d{2})/);
													return m ? m[1] : val;
												}
												if (typeof val === 'number') {
													// treat as minutes-since-midnight? fallback to string
													return String(val);
												}
												if (typeof val === 'object') {
													if (val.date) return extractTime(val.date);
													if (val.start_time) return extractTime(val.start_time);
													// try to find HH:MM inside JSON
													const s = JSON.stringify(val);
													const m = s.match(/(\d{2}:\d{2})/);
													return m ? m[1] : s;
												}
												return String(val);
											};

											const timeStr = extractTime(raw);
											const formatStr = String(formatVal || '');
											return (
														<button key={`${timeStr}-${idx}`} onClick={() => setSelectedTime(timeStr)} className={`py-2 rounded-md sm:py-2.5 transition-all ${selectedTime === timeStr ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'}`}>
															<div className="text-[10px] mb-0.5 opacity-70">{formatStr}</div>
															<div className="text-sm sm:text-sm font-bold mono">{formatDisplayTime(timeStr)}</div>
														</button>
											);
										})}
									</div>
								</div>
							</div>

							<div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg p-6">
								<div className="mb-10">
									<div className="h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent screen-curve mb-2 opacity-80"></div>
									<p className="text-center text-[10px] text-gray-500 tracking-[0.2em] mono uppercase">Screen</p>
								</div>

								<div className="space-y-2.5 mb-6">
												{rowNumbers.map((rowNum) => (
										<div key={rowNum} className="flex items-center gap-2">
											<span className="w-5 text-center text-gray-500 text-xs font-bold mono">{rowNum}</span>
											<div className="flex-1 flex gap-1.5 justify-center">
												{columns.map((col, colIdx) => {
													const seatId = `${col}-${rowNum}`;
													const status = getSeatStatus(seatId);
														const seatInfo = otherTakenMap[seatId] || [];
														const otherEntries = seatInfo.filter((b: any) => !b.matches);
														const title = otherEntries.length > 0 ? otherEntries.map((e: any) => `${e.show_time} • ${e.status}${e.mine ? ' (you)' : ''}${e.matches ? ' (selected)' : ''}`).join('\n') : undefined;

																return (
																	<button
																		key={seatId}
																		onClick={() => {
																			if (loadingSeats) return;
																			// If this seat has a server-side booking for the selected showtime that belongs
																			// to the current user, treat it as a reservation preview and open the modal
																			// instead of toggling selection (prevents showing the Pay button).
																			const entriesForSeat = otherTakenMap[seatId] || [];
																			if (entriesForSeat.some((e: any) => !!e.matches && !!e.mine)) {
																				return openReservationForSeat(seatId);
																			}
																			// open reservation modal for seats taken for this show_time
																			if (status === 'taken' || status === 'pending') return openReservationForSeat(seatId);
																			// otherwise toggle selection
																			toggleSeat(seatId);
																		}}
																		disabled={loadingSeats}
																		title={title}
																		className={
																			`seat w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-sm text-[10px] flex items-center justify-center ${
																				status === 'selected'
																					? 'bg-emerald-400 selected'
																					: status === 'pending'
																					? 'bg-yellow-400/80 taken cursor-not-allowed'
																					: status === 'taken'
																					? 'bg-red-500/70 taken cursor-not-allowed'
																					: 'bg-slate-600 hover:bg-slate-500'
																			} ${colIdx === 4 ? 'mr-3' : ''}`
																		}
																	>
																		{loadingSeats ? (<span className="text-[10px] text-slate-400">...</span>) : null}
																	</button>
																	);
												})}
											</div>
										
										</div>
									))}
								</div>


								{/* Column labels (A-J) aligned under seats (inside container, above legend) */}
								<div className="flex items-center gap-2 mt-2 mb-5">
									<span className="w-5" />
									<div className="flex-1 flex gap-1.5 justify-center">
										{columns.map((col, colIdx) => (
											<div key={col} className={`w-6 sm:w-7 md:w-8 text-center text-xs text-gray-400 ${colIdx === 4 ? 'mr-3' : ''}`}>{col}</div>
										))}
									</div>
									<span className="w-5" />
								</div>

								<div className="flex items-center justify-center gap-6 pt-5 border-t border-slate-700">
									<div className="flex items-center gap-2">
										<div className="w-4 h-4 rounded-sm bg-emerald-400"></div>
										<span className="text-xs text-slate-300">Selected</span>
									</div>
									<div className="flex items-center gap-2">
										<div className="w-4 h-4 rounded-sm bg-yellow-400"></div>
										<span className="text-xs text-slate-300">Pending (paid)</span>
									</div>
									<div className="flex items-center gap-2">
										<div className="w-4 h-4 rounded-sm bg-slate-600"></div>
										<span className="text-xs text-slate-300">Available</span>
									</div>
									<div className="flex items-center gap-2">
										<div className="w-4 h-4 rounded-sm bg-red-500/70"></div>
										<span className="text-xs text-slate-300">Taken</span>
									</div>
								</div>
							</div>


						</div>


					</div>
				</div>
			</div>
		</AuthenticatedLayout>
	);
}
