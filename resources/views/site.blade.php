<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="theme-color" content="#1B365D">
        <meta name="description" content="Provincial Planning and Development Office of Northern Samar: development plans, provincial data, maps and services.">
        <meta property="og:type" content="website">
        <meta property="og:title" content="PPDO Northern Samar · Planning our future">
        <meta property="og:description" content="Development plans, provincial statistics, maps and technical help for every municipality, barangay and Nortehanon.">
        <meta property="og:image" content="{{ asset('img/hero_brand.jpg') }}">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="675">
        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <link rel="preload" href="/fonts/bricolage-grotesque-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
        <link rel="preload" href="/img/hero_brand.webp" as="image">
        <link rel="stylesheet" href="/css/fonts.css">
        {{-- Hand-tuned stylesheet served as-is (a CSS minifier would drop the unprefixed backdrop-filter). --}}
        <link rel="stylesheet" href="/css/site.css?v={{ filemtime(public_path('css/site.css')) }}">
        <script nonce="{{ Vite::cspNonce() }}">if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('motion');</script>
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>PPDO Northern Samar · Planning our future</title>
        </x-inertia::head>
    </head>
    <body>
        <x-inertia::app />
    </body>
</html>
