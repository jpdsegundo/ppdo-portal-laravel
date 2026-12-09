<?php

namespace Tests\Feature\Site;

use App\Models\AuditLog;
use App\Models\Inquiry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PurgeCommandTest extends TestCase
{
    use RefreshDatabase;

    private function inquiry(string $status, int $daysOld): Inquiry
    {
        $i = Inquiry::query()->create([
            'ref' => Inquiry::newReference(), 'type' => 'Data request', 'name' => 'A', 'email' => 'a@example.com',
            'organization' => '', 'phone' => '', 'subject' => 'x', 'message' => 'x', 'consent_at' => now(), 'ip_hash' => 'h', 'status' => $status,
        ]);
        Inquiry::query()->whereKey($i->id)->update(['updated_at' => now()->subDays($daysOld)]);

        return $i;
    }

    public function test_only_old_resolved_inquiries_and_old_audit_entries_are_removed(): void
    {
        $oldResolved = $this->inquiry('resolved', 400);
        $recentResolved = $this->inquiry('resolved', 30);
        $oldOpen = $this->inquiry('new', 400);
        AuditLog::query()->insert([
            ['action' => 'login', 'entity' => 'user', 'user_email' => 'a@x', 'details' => '', 'ip' => '', 'created_at' => now()->subYears(4)],
            ['action' => 'login', 'entity' => 'user', 'user_email' => 'a@x', 'details' => '', 'ip' => '', 'created_at' => now()->subMonth()],
        ]);

        $this->artisan('ppdo:purge')->assertSuccessful();

        $this->assertModelMissing($oldResolved);
        $this->assertModelExists($recentResolved);
        $this->assertModelExists($oldOpen);
        $this->assertSame(1, AuditLog::query()->count());
    }
}
