<?php

namespace Tests\Feature\Site;

use App\Models\Resource;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ResourceDownloadTest extends TestCase
{
    use RefreshDatabase;

    private function resource(array $attrs = []): Resource
    {
        return Resource::query()->create(array_merge([
            'category' => 'plans', 'title' => 'Provincial Development Plan', 'description' => 'PDPFP', 'status' => '',
            'highlight' => false, 'external_url' => '', 'sort' => 0, 'active' => true,
        ], $attrs));
    }

    public function test_an_uploaded_file_downloads_from_private_storage_and_is_counted(): void
    {
        Storage::fake('local');
        Storage::disk('local')->put('resources/pdpfp.pdf', '%PDF-1.7 test');
        // File columns are not mass-assignable; only the upload code sets them.
        $r = $this->resource();
        $r->forceFill(['file_path' => 'resources/pdpfp.pdf', 'file_name' => 'PDPFP 2027-2033.pdf', 'file_mime' => 'application/pdf', 'file_size' => 13])->save();

        $this->get(route('resources.download', $r))
            ->assertOk()
            ->assertDownload('PDPFP 2027-2033.pdf');

        $this->assertSame(1, $r->fresh()->downloads);
    }

    public function test_a_missing_file_returns_gone_instead_of_an_error(): void
    {
        Storage::fake('local');
        $r = $this->resource();
        $r->forceFill(['file_path' => 'resources/missing.pdf', 'file_name' => 'missing.pdf'])->save();

        $this->get(route('resources.download', $r))->assertStatus(410);
    }

    public function test_a_link_only_resource_redirects_to_its_url(): void
    {
        $r = $this->resource(['external_url' => 'https://northernsamar.gov.ph/downloads']);

        $this->get(route('resources.download', $r))->assertRedirect('https://northernsamar.gov.ph/downloads');
    }

    public function test_hidden_resources_cannot_be_downloaded(): void
    {
        $r = $this->resource(['active' => false, 'external_url' => 'https://example.com']);

        $this->get(route('resources.download', $r))->assertNotFound();
    }
}
