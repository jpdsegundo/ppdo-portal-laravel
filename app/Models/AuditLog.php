<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

#[Fillable(['user_id', 'user_email', 'action', 'entity', 'entity_id', 'details', 'ip'])]
class AuditLog extends Model
{
    public const UPDATED_AT = null;

    /** Record who did what. Never throws: a logging failure must not block the action itself. */
    public static function record(Request $request, string $action, string $entity = '', string|int $entityId = '', string $details = ''): void
    {
        try {
            static::query()->create([
                'user_id' => $request->user()?->id,
                'user_email' => (string) ($request->user()?->email ?? ''),
                'action' => $action,
                'entity' => $entity,
                'entity_id' => (string) $entityId,
                'details' => mb_substr($details, 0, 500),
                'ip' => (string) $request->ip(),
            ]);
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
