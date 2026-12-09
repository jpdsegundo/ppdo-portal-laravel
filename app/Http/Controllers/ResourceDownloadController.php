<?php

namespace App\Http\Controllers;

use App\Models\Resource;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ResourceDownloadController extends Controller
{
    /**
     * Download a publication (counted). Files live in private storage, so this works on
     * shared hosting without the public storage symlink. Without a file, go to its link.
     */
    public function __invoke(Resource $resource): StreamedResponse|RedirectResponse
    {
        abort_unless($resource->active, 404);

        if ($resource->hasFile()) {
            abort_unless(Storage::disk('local')->exists($resource->file_path), 410, 'This file is no longer available.');
            $resource->increment('downloads');

            return Storage::disk('local')->download($resource->file_path, $resource->file_name, [
                'X-Content-Type-Options' => 'nosniff',
            ]);
        }

        abort_unless(filled($resource->external_url), 404);
        $resource->increment('downloads');

        return redirect()->away($resource->external_url);
    }
}
