<?php

namespace Tests\Feature\Site;

use App\Mail\InquiryReceipt;
use App\Mail\NewInquiryNotice;
use App\Models\Inquiry;
use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class InquiryTest extends TestCase
{
    use RefreshDatabase;

    private function valid(array $overrides = []): array
    {
        return array_merge([
            'type' => 'Data request',
            'name' => 'Juan Dela Cruz',
            'email' => 'juan@example.com',
            'organization' => 'MPDO Laoang',
            'message' => "CBMS 2024 tables for Laoang, please.\nThank you.",
            'consent' => true,
            'website' => '',
        ], $overrides);
    }

    public function test_a_valid_inquiry_is_stored_and_both_emails_are_sent(): void
    {
        Mail::fake();
        Setting::putMany(['contact_email' => 'ppdo@example.gov.ph']);

        $response = $this->from('/')->post('/inquiries', $this->valid());

        $inquiry = Inquiry::query()->sole();
        $response->assertRedirect('/')->assertInertiaFlash('inquiryRef', $inquiry->ref);
        $this->assertMatchesRegularExpression('/^PPDO-\d{8}-[A-Z0-9]{6}$/', $inquiry->ref);
        $this->assertSame('CBMS 2024 tables for Laoang, please.', $inquiry->subject);
        $this->assertSame('new', $inquiry->status);
        $this->assertNotNull($inquiry->consent_at);
        $this->assertNotSame('127.0.0.1', $inquiry->ip_hash);
        Mail::assertSent(NewInquiryNotice::class, fn ($m) => $m->hasTo('ppdo@example.gov.ph'));
        Mail::assertSent(InquiryReceipt::class, fn ($m) => $m->hasTo('juan@example.com'));
    }

    public function test_required_fields_and_consent_are_validated(): void
    {
        $this->from('/')->post('/inquiries', $this->valid(['name' => '', 'email' => 'nope', 'type' => 'Bribe', 'message' => '', 'consent' => false]))
            ->assertRedirect('/')
            ->assertSessionHasErrors(['name', 'email', 'type', 'message', 'consent']);

        $this->assertDatabaseCount('inquiries', 0);
    }

    public function test_the_honeypot_pretends_success_but_stores_nothing(): void
    {
        Mail::fake();

        $this->from('/')->post('/inquiries', $this->valid(['website' => 'http://spam.example']))
            ->assertRedirect('/')
            ->assertInertiaFlash('inquiryRef', 'PPDO-RECEIVED');

        $this->assertDatabaseCount('inquiries', 0);
        Mail::assertNothingSent();
    }

    public function test_a_mail_outage_does_not_lose_the_request(): void
    {
        Mail::shouldReceive('to')->andThrow(new \RuntimeException('SMTP down'));

        $this->from('/')->post('/inquiries', $this->valid())->assertRedirect('/');

        $this->assertDatabaseCount('inquiries', 1);
    }

    public function test_submissions_are_rate_limited_per_network(): void
    {
        Mail::fake();

        for ($i = 0; $i < 5; $i++) {
            $this->from('/')->post('/inquiries', $this->valid())->assertSessionHasNoErrors();
        }

        $this->from('/')->post('/inquiries', $this->valid())->assertSessionHasErrors('form');
        $this->assertDatabaseCount('inquiries', 5);
    }
}
