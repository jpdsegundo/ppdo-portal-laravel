<?php

namespace Database\Seeders;

use App\Models\News;
use App\Models\Priority;
use App\Models\Resource;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Stat;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;

/**
 * Default website content, carried over from the approved landing page (v13).
 * Only fills empty tables, so re-running it never overwrites staff edits.
 * Run `php artisan db:seed --class=SiteContentSeeder --force` on the server.
 */
class SiteContentSeeder extends Seeder
{
    private const DOWNLOADS = 'https://bit.ly/PPDONorthernSamar';

    public function run(): void
    {
        $this->settings();
        $this->fillIfEmpty(Stat::class, $this->stats());
        $this->fillIfEmpty(Service::class, $this->services());
        $this->fillIfEmpty(Priority::class, $this->priorities());
        $this->fillIfEmpty(Resource::class, $this->resources());
        $this->fillIfEmpty(News::class, $this->news());
    }

    private function settings(): void
    {
        $defaults = [
            'office_address' => '2nd Floor, Center Bldg., Provincial Capitol, Brgy. Dalakit, Catarman, Northern Samar',
            'contact_email' => 'ppdo_northernsamar@yahoo.com',
            'contact_email_alt' => 'ppdo.northernsamar@gmail.com',
            'contact_phone' => '(055) 500 1098',
            'office_hours' => 'Monday to Friday, 8:00 AM – 5:00 PM',
            'downloads_url' => self::DOWNLOADS,
            'stats_note' => 'Population carried over from the current PPDO site and shown as the 2026 reference. Confirm it against the latest PSA release before publishing.',
            'footer_note' => '© 2026 Provincial Planning and Development Office, Provincial Government of Northern Samar.',
            'privacy_notice' => 'PPDO Northern Samar collects the information in this form only to respond to your request. It is processed in accordance with the Data Privacy Act of 2012 (RA 10173), accessed only by authorized PPDO staff, and retained only as long as needed to resolve your request. You may ask to access, correct or delete your information by contacting the office.',
        ];
        // Keep anything staff already changed; only add missing keys.
        $existing = Setting::query()->pluck('key')->all();
        Setting::putMany(array_diff_key($defaults, array_flip($existing)));
    }

    /** @param class-string<Model> $model */
    private function fillIfEmpty(string $model, array $rows): void
    {
        if ($model::query()->exists()) {
            return;
        }
        foreach ($rows as $i => $row) {
            $model::query()->create($row + ['sort' => $i]);
        }
    }

    private function stats(): array
    {
        return [
            ['label' => 'People, 2026 reference', 'value' => 645789, 'decimals' => 0, 'bar' => 100, 'unit' => ''],
            ['label' => 'Municipalities', 'value' => 24, 'decimals' => 0, 'bar' => 60, 'unit' => ''],
            ['label' => 'Barangays', 'value' => 569, 'decimals' => 0, 'bar' => 80, 'unit' => ''],
            ['label' => 'Land area', 'value' => 3692.93, 'decimals' => 2, 'bar' => 70, 'unit' => 'km²'],
        ];
    }

    private function services(): array
    {
        return [
            ['icon' => 'map', 'title' => 'Provincial GIS and maps', 'description' => 'Administrative boundaries, land use, hazard layers and other spatial references for planners, agencies and investors. Start with the interactive municipality map below.', 'link' => '#map', 'link_label' => 'Open the map', 'featured' => true],
            ['icon' => 'doc', 'title' => 'Development plans', 'description' => 'The Provincial Development and Physical Framework Plan, investment programs and sector plans.', 'link' => '#library', 'link_label' => 'See the plans', 'featured' => false],
            ['icon' => 'chart', 'title' => 'Statistics and CBMS', 'description' => 'Socioeconomic profile and community based monitoring data for targeted programs.', 'link' => '#data', 'link_label' => 'View the numbers', 'featured' => false],
            ['icon' => 'users', 'title' => 'Help for municipal planners', 'description' => 'Technical assistance on comprehensive development plans, land use plans and project proposals.', 'link' => '#contact', 'link_label' => 'Ask for help', 'featured' => false],
            ['icon' => 'clock', 'title' => 'Project monitoring', 'description' => 'Tracking provincial projects from approval to completion so results stay visible.', 'link' => '#agenda', 'link_label' => 'See priorities', 'featured' => false],
        ];
    }

    private function priorities(): array
    {
        return [
            ['icon' => 'heart', 'title' => 'Healthy, resilient communities', 'description' => 'Health care, schools and social services that reach every barangay.', 'points' => "Access to services\nLearning outcomes\nSocial protection"],
            ['icon' => 'waves', 'title' => 'Climate smart development', 'description' => 'Risk informed plans that protect coasts, rivers, forests and the people near them.', 'points' => "Hazard mapping\nEcosystem protection\nDisaster preparedness"],
            ['icon' => 'sprout', 'title' => 'Secure livelihoods', 'description' => 'Farming, fishing, tourism and enterprise that keep income and food on the table.', 'points' => "Agriculture and fisheries\nTourism around Biri\nLocal enterprise"],
            ['icon' => 'network', 'title' => 'Connected governance', 'description' => 'Open data, digital services and real consultation with the public.', 'points' => "Transparency\nDigital inclusion\nPublic participation"],
        ];
    }

    private function resources(): array
    {
        $rows = [
            ['Development Plans', 'Provincial Development and Physical Framework Plan', 'Long range spatial and development strategy for the province.'],
            ['Development Plans', 'Provincial Development Investment Program', 'Priority programs and projects with indicative budgets.'],
            ['Development Plans', 'Annual Investment Program', 'Projects lined up for funding this year.'],
            ['Statistics', 'Socioeconomic Profile of Northern Samar', 'Population, economy, services and infrastructure in one profile.'],
            ['Statistics', 'CBMS provincial summary tables', 'Community based monitoring indicators by municipality.'],
            ['Maps', 'Provincial land use map', 'Existing and proposed land use across the 24 municipalities.'],
            ['Maps', 'Multi hazard susceptibility maps', 'Flood, landslide and storm surge references for planning.'],
            ['Forms', 'Data request form', 'Ask PPDO for datasets, maps or statistical tables.'],
            ['Forms', 'Technical assistance request form', 'Request support for local plans and project proposals.'],
        ];

        return array_map(fn ($r) => ['category' => $r[0], 'title' => $r[1], 'description' => $r[2], 'status' => 'Sample record', 'external_url' => self::DOWNLOADS], $rows);
    }

    private function news(): array
    {
        return [
            ['category' => 'Planning', 'title' => 'Work begins on the Provincial Development Plan 2027 to 2033', 'summary' => 'A province wide effort to turn development goals into measurable results, with consultations across all 24 municipalities.', 'link' => '#library', 'link_label' => 'See the plans', 'image' => 'river', 'icon' => 'doc', 'illustrative' => false, 'published_on' => '2026-11-15'],
            ['category' => 'Topic', 'title' => 'Building climate resilience into local plans', 'summary' => 'How hazard data shapes where and how the province invests.', 'link' => '#agenda', 'link_label' => 'Development agenda', 'image' => 'magsapad', 'icon' => 'waves', 'illustrative' => true, 'published_on' => '2026-11-01'],
            ['category' => 'Topic', 'title' => 'Opening up planning data and maps', 'summary' => 'Making spatial information easier for everyone to find and use.', 'link' => '#map', 'link_label' => 'Municipality map', 'image' => 'sunset', 'icon' => 'map', 'illustrative' => true, 'published_on' => '2026-10-20'],
        ];
    }
}
