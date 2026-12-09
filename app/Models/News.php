<?php

namespace App\Models;

use App\Models\Concerns\HasSiteOrdering;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['category', 'title', 'summary', 'link', 'link_label', 'image', 'icon', 'tone', 'illustrative', 'published_on', 'sort', 'active'])]
class News extends Model
{
    use HasSiteOrdering;

    protected $table = 'news';

    protected function casts(): array
    {
        return ['illustrative' => 'boolean', 'active' => 'boolean', 'sort' => 'integer', 'published_on' => 'date:Y-m-d'];
    }

    /** Newest first. */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('active', true)->orderByDesc('published_on')->orderBy('sort')->orderByDesc('id');
    }

    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'category' => $this->category,
            'title' => $this->title,
            'summary' => $this->summary,
            'link' => $this->link,
            'link_label' => $this->link_label,
            'icon' => $this->icon,
            'tone' => $this->tone,
            'image' => $this->image !== '' ? asset("img/{$this->image}.webp") : null,
            'illustrative' => $this->illustrative,
            'published_on' => $this->published_on?->format('Y-m-d'),
        ];
    }
}
