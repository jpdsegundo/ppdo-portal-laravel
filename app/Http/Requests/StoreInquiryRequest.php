<?php

namespace App\Http\Requests;

use App\Support\SiteCatalog;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::in(SiteCatalog::INQUIRY_TYPES)],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email:rfc', 'max:254'],
            'organization' => ['nullable', 'string', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'subject' => ['nullable', 'string', 'max:160'],
            'message' => ['required', 'string', 'max:4000'],
            'consent' => ['accepted'],
            'website' => ['nullable', 'string', 'max:200'],   // honeypot, checked in the controller
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'type.required' => 'Choose a topic.',
            'type.in' => 'Choose a topic.',
            'name.required' => 'Enter your name.',
            'email.required' => 'Enter an email address like name@example.com.',
            'email.email' => 'Enter an email address like name@example.com.',
            'message.required' => 'Write a short message so we know how to help.',
            'consent.accepted' => 'Please agree so we can process your request.',
        ];
    }
}
