<?php

namespace App\Models;

use App\Models\Concerns\HasSiteOrdering;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * A publication in the library: an uploaded file and/or an external link.
 *
 * @property int $id
 * @property string $category
 * @property string $title
 * @property string $description
 * @property string $status
 * @property bool $highlight
 * @property string $external_url
 * @property string|null $file_path
 * @property string|null $file_name
 * @property string|null $file_mime
 * @property int|null $file_size
 * @property int $downloads
 */
#[Fillable(['category', 'title', 'description', 'status', 'highlight', 'external_url', 'sort', 'active'])]
#[Hidden(['file_path'])]
class Resource extends Model
{
    use HasSiteOrdering;

    protected $table = 'resources';

    protected function casts(): array
    {
        return ['highlight' => 'boolean', 'active' => 'boolean', 'sort' => 'integer', 'downloads' => 'integer', 'file_size' => 'integer'];
    }

    /** Library order: sort first, newest first within the same sort value. */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('active', true)->orderBy('sort')->orderByDesc('id');
    }

    public function hasFile(): bool
    {
        return filled($this->file_path);
    }

    /** Shape sent to the public page: never exposes the storage path. */
    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'category' => $this->category,
            'title' => $this->title,
            'description' => $this->description,
            'status' => $this->status,
            'highlight' => $this->highlight,
            'file' => $this->hasFile() ? ['name' => $this->file_name, 'size' => $this->file_size, 'type' => $this->file_mime] : null,
            'url' => $this->hasFile() ? route('resources.download', $this) : ($this->external_url ?: null),
            'downloads' => $this->downloads,
        ];
    }
}
