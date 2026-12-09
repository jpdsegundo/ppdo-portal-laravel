<?php

namespace Tests\Feature\Site;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityHeadersTest extends TestCase
{
    use RefreshDatabase;

    public function test_baseline_headers_are_always_sent(): void
    {
        $this->get('/')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Referrer-Policy')
            ->assertHeader('Permissions-Policy');
    }

    public function test_production_adds_a_nonce_based_csp_and_hsts(): void
    {
        $this->app['env'] = 'production';

        $response = $this->get('/');

        $csp = (string) $response->headers->get('Content-Security-Policy');
        $this->assertMatchesRegularExpression("/script-src 'self' 'nonce-[^']+'/", $csp);
        $this->assertStringContainsString("frame-ancestors 'none'", $csp);
        $response->assertHeader('Strict-Transport-Security');

        // Every executable inline script must carry the same nonce (JSON data blocks are not executed).
        preg_match("/'nonce-([^']+)'/", $csp, $m);
        preg_match_all('/<script(?![^>]*\bsrc=)([^>]*)>/', $response->getContent(), $inline);
        foreach ($inline[1] as $attrs) {
            if (str_contains($attrs, 'application/json')) {
                continue;
            }
            $this->assertStringContainsString('nonce="'.$m[1].'"', $attrs);
        }
    }

    public function test_public_self_registration_is_disabled(): void
    {
        $this->get('/register')->assertNotFound();
    }
}
