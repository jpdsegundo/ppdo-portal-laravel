<?php

namespace App\Support;

/**
 * Fixed option lists shared by validation, the admin forms and the public site.
 */
final class SiteCatalog
{
    public const ICONS = ['doc', 'chart', 'map', 'users', 'clock', 'pulse', 'download', 'hands', 'heart', 'waves', 'sprout', 'leaf', 'wheat', 'network', 'book', 'form', 'pin', 'mail'];

    public const TONES = ['teal', 'sky', 'sun', 'coral'];

    /** Photos bundled in public/img (Wikimedia Commons, credited in the site footer). '' = no photo. */
    public const PHOTOS = ['', 'river', 'magsapad', 'sunset', 'caranas', 'hero', 'belat', 'allen', 'balicuartro', 'capitol', 'capul', 'laoang'];

    public const RESOURCE_CATEGORIES = ['Development Plans', 'Statistics', 'Maps', 'Forms', 'Reports', 'Ordinances & Policies'];

    public const INQUIRY_TYPES = ['Data request', 'Technical assistance', 'Consultation or meeting', 'Partnership', 'Something else'];

    public const INQUIRY_STATUSES = ['new', 'in_progress', 'resolved'];

    /** Settings that the public site may read. Everything else stays server-side. */
    public const PUBLIC_SETTINGS = ['office_address', 'contact_email', 'contact_email_alt', 'contact_phone', 'office_hours', 'downloads_url', 'stats_note', 'footer_note', 'privacy_notice'];

    /** File types staff may upload to publications. */
    public const UPLOAD_EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'ppt', 'pptx', 'zip', 'kml', 'kmz', 'geojson', 'png', 'jpg', 'jpeg', 'txt'];
}
