<?php

namespace Tests\Feature\Site;

use App\Models\News;
use App\Models\Resource;
use App\Models\Service;
use Database\Seeders\SiteContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_renders_seeded_content_with_the_site_view(): void
    {
        $this->seed(SiteContentSeeder::class);

        $this->get('/')
            ->assertOk()
            ->assertSee('/css/site.css', false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('home')
                ->where('settings.contact_phone', '(055) 500 1098')
                ->where('settings.contact_email', 'ppdo_northernsamar@yahoo.com')
                ->has('stats', 4)
                ->has('services', 5)
                ->has('priorities', 4, fn (Assert $p) => $p->whereType('points', 'array')->etc())
                ->has('resources')
                ->has('news', 3)
                ->where('inquiryTypes.0', 'Data request'));
    }

    public function test_hidden_items_are_not_published(): void
    {
        $this->seed(SiteContentSeeder::class);
        Service::query()->first()->update(['active' => false]);
        News::query()->first()->update(['active' => false]);

        $this->get('/')->assertInertia(fn (Assert $page) => $page->has('services', 4)->has('news', 2));
    }

    public function test_private_settings_and_file_paths_never_reach_the_browser(): void
    {
        $this->seed(SiteContentSeeder::class);
        Resource::query()->first()->forceFill(['file_path' => 'resources/secret.pdf', 'file_name' => 'plan.pdf', 'file_size' => 1000])->save();

        $response = $this->get('/');

        $response->assertDontSee('resources/secret.pdf', false);
        $response->assertInertia(fn (Assert $page) => $page->missing('settings.admin_email')->missing('resources.0.file_path'));
    }
}
