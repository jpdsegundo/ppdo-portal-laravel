<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;

/**
 * Shared scopes for content shown on the public site.
 */
trait HasSiteOrdering
{
    /** Only items marked "Visible on website", in their sort order. */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('active', true)->orderBy('sort')->orderBy('id');
    }
}
