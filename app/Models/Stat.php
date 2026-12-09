<?php

namespace App\Models;

use App\Models\Concerns\HasSiteOrdering;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['label', 'value', 'decimals', 'unit', 'bar', 'sort', 'active'])]
class Stat extends Model
{
    use HasSiteOrdering;

    protected $table = 'stats';

    protected function casts(): array
    {
        return ['value' => 'float', 'decimals' => 'integer', 'bar' => 'integer', 'sort' => 'integer', 'active' => 'boolean'];
    }
}
