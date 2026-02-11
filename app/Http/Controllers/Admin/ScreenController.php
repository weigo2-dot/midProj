<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Screen;
use Illuminate\Support\Facades\Redirect;

class ScreenController extends Controller
{
    public function index()
    {
        $screens = Screen::orderBy('name')->paginate(20);
        return Inertia::render('Admin/Screens/Index', ['screens' => $screens]);
    }

    public function create()
    {
        return Inertia::render('Admin/Screens/Create');
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'rows' => 'required|integer|min:1|max:26',
            'columns' => 'required|integer|min:1|max:50',
        ]);

        Screen::create($data);

        return Redirect::route('admin.screens.index');
    }

    public function edit(Screen $screen)
    {
        return Inertia::render('Admin/Screens/Edit', ['screen' => $screen]);
    }

    public function update(Request $request, Screen $screen)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'rows' => 'required|integer|min:1|max:26',
            'columns' => 'required|integer|min:1|max:50',
        ]);

        $screen->update($data);

        return Redirect::route('admin.screens.index');
    }

    public function destroy(Screen $screen)
    {
        $screen->delete();
        return Redirect::route('admin.screens.index');
    }
}
