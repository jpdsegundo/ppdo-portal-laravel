New {{ strtolower($inquiry->type) }} received through the PPDO website.

Reference:    {{ $inquiry->ref }}
Name:         {{ $inquiry->name }}
Email:        {{ $inquiry->email }}
Organization: {{ $inquiry->organization ?: '—' }}
Phone:        {{ $inquiry->phone ?: '—' }}
Subject:      {{ $inquiry->subject }}

{{ $inquiry->message }}

Reply to this email to answer the sender directly.
