<?php

namespace App\Mail;

use App\Models\Inquiry;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class NewInquiryNotice extends Mailable
{
    public function __construct(public Inquiry $inquiry) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: [new Address($this->inquiry->email, $this->inquiry->name)],
            subject: "[PPDO Portal] {$this->inquiry->type}: {$this->inquiry->subject} ({$this->inquiry->ref})",
        );
    }

    public function content(): Content
    {
        return new Content(text: 'mail.new-inquiry');
    }
}
