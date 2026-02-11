import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function MoviesIndex({ movies = [] }: any): JSX.Element {
	const firstId = movies && movies.length ? movies[0].id : 1;

	return (
		<AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-100">Movies</h2>}>
			<Head title="Movies" />

			<div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="bg-gray-900 p-6 rounded-2xl glass">
					<h3 className="text-lg font-bold mb-2">All movies</h3>
					<p className="text-sm text-slate-400 mb-4">Click a movie to book.</p>

					<div className="space-y-3">
						{movies.length ? (
							movies.map((m: any) => (
								<Link key={m.id} href={route('movies.booking', m.id)} className="block px-4 py-3 bg-emerald-500 text-slate-900 rounded-md">{m.title} — Book</Link>
							))
						) : (
							<div className="text-sm text-slate-400">No movies available</div>
						)}
					</div>
				</div>
			</div>
		</AuthenticatedLayout>
	);
}
