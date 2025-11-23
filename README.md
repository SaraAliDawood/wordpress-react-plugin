Overview

This repository contains a complete implementation of a React-powered interactive test integrated with a custom WordPress plugin.
The project enables delivering paid assessments (like personality quizzes) inside WordPress, using:

React (Vite) frontend

WordPress custom plugin (PHP)

WooCommerce access verification

WordPress REST API endpoints

Dynamic React injection into WordPress pages

This repo demonstrates end-to-end full-stack plugin development across modern JavaScript (React) , (framer motion) and backend (WordPress + WooCommerce + cf7).

eatures
🔗 1. WordPress Plugin + React Integration

The custom plugin dynamically loads the React build file into WordPress when the user has access.

🔐 2. Access Control via WooCommerce

The plugin checks if the user purchased a product before showing the test.

📩 3. Contact Form 7 Email Capture

If the user is not logged in or has no email cookie, the plugin uses CF7 to collect an email.

🧪 4. React Personality Test

The React app renders the full LPI test UI.

🗄️ 5. Results Storage (PDF)

After completing the test, the React app submits a result to: POST /wp-json/lpi/v1/submit-result
    The plugin stores:

Email

PDF result URL

| Endpoint                | Method | Purpose                         |
| ----------------------- | ------ | ------------------------------- |
| `/lpi/v1/access`        | GET    | Check WooCommerce order access  |
| `/lpi/v1/check-quiz`    | GET    | Check if test already completed |
| `/lpi/v1/submit-result` | POST   | Save the final PDF result       |

Frontend

React

Vite

JavaScript (ES6)

Dynamic script injection

Fetch API

Backend

WordPress

WooCommerce

Contact Form 7

WordPress REST API

PHP

MySQL (wp_lpi_results table)

WordPress Plugin Installation

Create a new folder inside:

/wp-content/plugins/


Add the plugin PHP file:

wordpress-react-plugin.php


Add your React build output into:

/assets


Activate the plugin in WordPress admin.

Use the shortcode:

[lpi_test]

project type 
LMS systems

Paid tests & assessments