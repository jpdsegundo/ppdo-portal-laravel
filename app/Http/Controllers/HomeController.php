<?php

namespace App\Http\Controllers;

use App\Models\News;
use App\Models\Priority;
use App\Models\Resource;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Stat;
use App\Support\SiteCatalog;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /** The public landing page. All editable content arrives as page props. */
    public function __invoke(): Response
    {
        $settings = array_intersect_key(Setting::allValues(), array_flip(SiteCatalog::PUBLIC_SETTINGS));

        return Inertia::render('home', [
            'settings' => array_merge(array_fill_keys(SiteCatalog::PUBLIC_SETTINGS, ''), $settings),
            'stats' => Stat::query()->published()->get(['id', 'label', 'value', 'decimals', 'unit', 'bar']),
            'services' => Service::query()->published()->get(['id', 'icon', 'title', 'description', 'link', 'link_label', 'featured']),
            'priorities' => Priority::query()->published()->get(['id', 'icon', 'title', 'description', 'points'])
                ->map(fn (Priority $p) => [
                    'id' => $p->id, 'icon' => $p->icon, 'title' => $p->title, 'description' => $p->description,
                    'points' => array_values(array_filter(array_map('trim', preg_split('/\R/', (string) $p->points)))),
                ]),
            'resources' => Resource::query()->published()->get()->map->toPublicArray(),
            'news' => News::query()->published()->limit(12)->get()->map->toPublicArray(),
            'inquiryTypes' => SiteCatalog::INQUIRY_TYPES,
        ]);
    }
}
