<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $ref
 * @property string $type
 * @property string $name
 * @property string $email
 * @property string $organization
 * @property string $phone
 * @property string $subject
 * @property string $message
 * @property string $status
 */
#[Fillable(['ref', 'type', 'name', 'email', 'organization', 'phone', 'subject', 'message', 'consent_at', 'ip_hash', 'status', 'notes'])]
#[Hidden(['ip_hash'])]
class Inquiry extends Model
{
    protected function casts(): array
    {
        return ['consent_at' => 'datetime'];
    }

    /** Reference shown to the requester, e.g. PPDO-20261210-9F3A1C. */
    public static function newReference(): string
    {
        do {
            $ref = 'PPDO-'.now()->format('Ymd').'-'.Str::upper(bin2hex(random_bytes(3)));
        } while (static::query()->where('ref', $ref)->exists());

        return $ref;
    }
}
