<?php

// Vercel serverless entry point: set the /tmp-based defaults, then hand over to Laravel.
require __DIR__.'/../bootstrap/vercel.php';

require __DIR__.'/../public/index.php';
