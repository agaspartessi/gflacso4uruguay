<?php
// This file is part of Moodle - http://moodle.org/
// GNU GPL v3 or later: http://www.gnu.org/copyleft/gpl.html

namespace theme_gflacso4uruguay\output;

defined('MOODLE_INTERNAL') || die();

/**
 * Uruguay additions to Boost's renderer.
 *
 * @package theme_gflacso4uruguay
 * @copyright 2026 FLACSO Uruguay
 * @license http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class core_renderer extends \theme_boost\output\core_renderer {
    /**
     * Load grader measurements only on the grader report, for every course.
     *
     * @return string End-of-body HTML supplied by Boost/core.
     */
    public function standard_end_of_body_html() {
        if ($this->page->pagetype === 'grade-report-grader-index') {
            $this->page->requires->js_call_amd('theme_gflacso4uruguay/grader_sticky', 'init');
        }
        return parent::standard_end_of_body_html();
    }
}
