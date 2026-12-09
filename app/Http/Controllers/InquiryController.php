<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInquiryRequest;
use App\Mail\InquiryReceipt;
use App\Mail\NewInquiryNotice;
use App\Models\Inquiry;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;

class InquiryController extends Controller
{
    /** Contact form: store the request, give the sender a reference number, notify the office. */
    public function store(StoreInquiryRequest $request): RedirectResponse
    {
        // Honeypot: real visitors never fill the hidden "website" field. Pretend success, store nothing.
        if (filled($request->input('website'))) {
            Inertia::flash('inquiryRef', 'PPDO-RECEIVED');

            return back();
        }

        $data = $request->safe()->except(['consent', 'website']);
        $subject = trim((string) ($data['subject'] ?? ''));
        if ($subject === '') {
            // The public form has no subject line: use the first line of the message.
            $subject = Str::limit(trim(Str::before($data['message'], "\n")), 77, '…');
        }

        $inquiry = Inquiry::query()->create([
            ...$data,
            'organization' => (string) ($data['organization'] ?? ''),
            'phone' => (string) ($data['phone'] ?? ''),
            'subject' => $subject,
            'ref' => Inquiry::newReference(),
            'consent_at' => now(),
            'ip_hash' => substr(hash_hmac('sha256', (string) $request->ip(), (string) config('app.key')), 0, 32),
            'status' => 'new',
        ]);

        $this->notify($inquiry);

        Inertia::flash('inquiryRef', $inquiry->ref);

        return back();
    }

    /** Email the office and the sender. A mail outage must never lose the request itself. */
    private function notify(Inquiry $inquiry): void
    {
        $office = (string) (config('mail.inquiry_notify_to') ?: Setting::get('contact_email'));
        try {
            if ($office !== '') {
                Mail::to($office)->send(new NewInquiryNotice($inquiry));
            }
            Mail::to($inquiry->email)->send(new InquiryReceipt($inquiry));
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
