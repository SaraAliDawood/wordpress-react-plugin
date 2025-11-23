<?php
/*
Plugin Name: React LPI Test (New)
Description: New version of React LPI Test
Version: 1.0
*/

function react_lpi_test_init() {
    // لا تحمل السكريبت مباشرة
}
add_action('init', 'react_lpi_test_init');

function render_lpi_test_app() {
    ob_start();

    $plugin_url = plugin_dir_url(FILE);
    $wc_email = isset($_COOKIE['user_email']) ? sanitize_email($_COOKIE['user_email']) : '';
    $form_email = isset($_COOKIE['lpi_form_email']) ? sanitize_email($_COOKIE['lpi_form_email']) : '';
    $email = $wc_email ?: $form_email;

    echo '<div id="lpi-app">';
    if (!$email) {
        echo '<p>من فضلك أدخل بريدك الإلكتروني للمتابعة:</p>';
        echo do_shortcode('[contact-form-7 id="5172e94" title="Home 3 contact"]');
    } else {
        echo "<p>جارٍ التحقق من حالة الدفع...</p>";
        echo "<script>
            fetch('https://msh.ae/wp-json/lpi/v1/access?email=' + encodeURIComponent('$email'))
                .then(res => res.json())
                .then(data => {
                    if (data.access) {
                        document.getElementById('lpi-app').innerHTML = '<div id=\"root\"></div>';
                        window.LPI_EMAIL = '$email';

                        // تحميل سكريبت الريأكت بعد التأكد
                        var script = document.createElement('script');
                        script.src = '{$plugin_url}assets/main-0JYNGHec.js';
                        script.defer = true;
                        document.body.appendChild(script);
                    } else {
                        alert('يجب أن تقوم بالدفع أولاً للوصول إلى الاختبار.');
                        window.location.href = 'https://msh.ae/منتج/اختبار-الشخصية-المتقدم-lpi/';
                    }
                });
        </script>";
    }
    echo '</div>';

    echo <<<JS
<script>
document.addEventListener("wpcf7mailsent", function(event) {
    var inputs = event.detail.inputs;
    var emailField = inputs.find(input => input.name === "your-email");

    if (emailField) {
        var email = emailField.value;
        document.cookie = "lpi_form_email=" + encodeURIComponent(email) + "; path=/; max-age=31536000";
        window.LPI_EMAIL = email;

        fetch("https://msh.ae/wp-json/lpi/v1/access?email=" + encodeURIComponent(email))
            .then(res => res.json())
            .then(data => {
                if (data.access) {
                    location.reload(); // إعادة تحميل الصفحة لعرض الاختبار
                } else {
                    window.location.href = "https://msh.ae/%D9%85%D9%86%D8%AA%D8%AC/%D8%A7%D8%AE%D8%AA%D8%A8%D8%A7%D8%B1-%D8%A7%D9%84%D8%B4%D8%AE%D8%B5%D9%8A%D8%A9-%D8%A7%D9%84%D9%85%D8%AA%D9%82%D8%AF%D9%85-lpi/";
                }
            });
    }
});
</script>
JS;

    return ob_get_clean();
}
add_shortcode('lpi_test', 'render_lpi_test_app');

// إنشاء الجدول عند التفعيل
register_activation_hook(FILE, function() {
    global $wpdb;
    $table = $wpdb->prefix . 'lpi_results';
    $charset = $wpdb->get_charset_collate();

    $sql = "CREATE TABLE IF NOT EXISTS $table (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255),
        pdf_url TEXT
    ) $charset;";

    require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
    dbDelta($sql);
});

// API لحفظ النتيجة
add_action('rest_api_init', function () {
    register_rest_route('lpi/v1', '/submit-result', [
        'methods' => 'POST',
        'callback' => function ($request) {
            global $wpdb;
            $email = sanitize_email($request->get_param('email'));
            $pdf_url = esc_url_raw($request->get_param('pdf_url'));

            if (!$email || !$pdf_url) {
                return new WP_REST_Response(['success' => false, 'message' => 'Missing data'], 400);
            }
$exists = $wpdb->get_var($wpdb->prepare("SELECT id FROM {$wpdb->prefix}lpi_results WHERE email = %s", $email));
            if ($exists) {
                $wpdb->update($wpdb->prefix . 'lpi_results', [
                    'pdf_url' => $pdf_url
                ], ['id' => $exists]);
            } else {
                $wpdb->insert($wpdb->prefix . 'lpi_results', [
                    'email' => $email,
                    'pdf_url' => $pdf_url
                ]);
            }

            return new WP_REST_Response(['success' => true], 200);
        },
        'permission_callback' => '__return_true',
    ]);
});

// API لفحص النتيجة
add_action('rest_api_init', function () {
    register_rest_route('lpi/v1', '/check-quiz', [
        'methods' => 'GET',
        'callback' => function ($request) {
            global $wpdb;
            $email = sanitize_email($request->get_param('email'));

            $result = $wpdb->get_row(
                $wpdb->prepare("SELECT pdf_url FROM {$wpdb->prefix}lpi_results WHERE email = %s", $email)
            );

            return new WP_REST_Response([
                'completed' => !empty($result),
                'pdf_url' => $result ? $result->pdf_url : null
            ], 200);
        },
        'permission_callback' => '__return_true',
    ]);
});

// API التحقق من الوصول (الدفع)
add_action('rest_api_init', function () {
    register_rest_route('lpi/v1', '/access', [
        'methods' => 'GET',
        'callback' => function ($request) {
            global $wpdb;
            $email = sanitize_email($request->get_param('email'));

            if (!$email) {
                return rest_ensure_response(['access' => false, 'reason' => 'no_email']);
            }

            if ($request->get_param('reset') === 'true') {
                $deleted = $wpdb->delete($wpdb->prefix . 'lpi_results', ['email' => $email]);
                return rest_ensure_response([
                    'access' => false,
                    'reset' => true,
                    'deleted' => $deleted,
                    'reason' => 'manual_reset'
                ]);
            }

            $orders = wc_get_orders([
                'status' => 'completed',
                'billing_email' => $email,
                'limit' => 1
            ]);

            if (!empty($orders)) {
                return rest_ensure_response(['access' => true]);
            }

            return rest_ensure_response(['access' => false, 'reason' => 'no_match']);
        },
        'permission_callback' => '__return_true',
    ]);
});

