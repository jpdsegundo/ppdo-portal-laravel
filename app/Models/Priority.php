<?php

namespace App\Models;

use App\Models\Concerns\HasSiteOrdering;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['icon', 'title', 'description', 'points', 'sort', 'active'])]
class Priority extends Model
{
    use HasSiteOrdering;

    protected $table = 'priorities';

    protected function casts(): array
    {
        return ['sort' => 'integer', 'active' => 'boolean'];
    }
}
