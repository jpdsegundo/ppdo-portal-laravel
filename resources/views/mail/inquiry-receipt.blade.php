Dear {{ $inquiry->name }},

Thank you for contacting the Provincial Planning and Development Office of Northern Samar. We have received your request "{{ $inquiry->subject }}".

Reference number: {{ $inquiry->ref }}

Please keep this reference for follow-ups. This is an automated message.

PPDO Northern Samar
{{ \App\Models\Setting::get('office_address') }}
{{ \App\Models\Setting::get('contact_phone') }}
