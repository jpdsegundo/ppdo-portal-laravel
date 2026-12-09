<?php

namespace App\Models;

use App\Models\Concerns\HasSiteOrdering;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['icon', 'title', 'description', 'link', 'link_label', 'featured', 'sort', 'active'])]
class Service extends Model
{
    use HasSiteOrdering;

    protected $table = 'services';

    protected function casts(): array
    {
        return ['featured' => 'boolean', 'sort' => 'integer', 'active' => 'boolean'];
    }
}
