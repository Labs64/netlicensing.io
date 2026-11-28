---
layout: page
title: "Contact NetLicensing"
description: "Contact the NetLicensing team at Labs64 about licensing your product, plans and pricing, Enterprise or your integration. Send a message, email info@netlicensing.io or book a call."
last_modified_at: 2026-11-28
permalink: "/contact/"
tags:
- contact
- sales
- quote
- request
- enquiry
---
<div class="row NL_banner">
    <div class="col-md-8 col-md-offset-2 NL_about_page NL_banner_balance">
        <h1>Contact NetLicensing</h1>
        <span>Questions about licensing your product, plans or Enterprise? Send us a message, email <a href="mailto:{{ site.email }}?subject=NetLicensing%20Contact">{{ site.email }}</a> or book a call.</span>
    </div>
</div>

<!-- Routes for visitors who don't need the form. Same cards as /enterprise/ and /documentation/. -->
<section class="NL_home_section">
    <h2 class="sr-only">Ways to Reach Us</h2>
    <div class="row NL_industry_problem_row NL_trust_cards NL_home_proof NL_integrator_cards">
    <div class="col-md-3 col-sm-6 NL_feature">
        <figure class="hover_effect"><figcaption>
            <img loading="lazy" decoding="async" src="{{ '/img/features/predefined_client_libraries.png' | relative_url }}" alt="">
            <h3>Community Support</h3>
            <p>Ask questions and report issues in the NetLicensing Community repository.</p>
            <p class="NL_home_link"><a href="https://github.com/Labs64/NetLicensing-Community" target="_blank" rel="noopener">GitHub &rarr;</a></p>
        </figcaption></figure>
    </div>
    <div class="col-md-3 col-sm-6 NL_feature">
        <figure class="hover_effect"><figcaption>
            <img loading="lazy" decoding="async" src="{{ '/img/features/easy_setup_and_integration.png' | relative_url }}" alt="">
            <h3>Technical Questions</h3>
            <p>Many integration questions already have an answer in the wiki.</p>
            <p class="NL_home_link"><a href="https://netlicensing.io/wiki/faq">FAQ &amp; troubleshooting &rarr;</a></p>
        </figcaption></figure>
    </div>
    <div class="col-md-3 col-sm-6 NL_feature">
        <figure class="hover_effect"><figcaption>
            <img loading="lazy" decoding="async" src="{{ '/img/features/online_management_portal.png' | relative_url }}" alt="">
            <h3>Send an Email</h3>
            <p>Ask about plans, request a quote or tell us what you need.</p>
            <p class="NL_home_link"><a href="mailto:{{ site.email }}?subject=NetLicensing%20Contact">{{ site.email }} &rarr;</a></p>
        </figcaption></figure>
    </div>
    <div class="col-md-3 col-sm-6 NL_feature">
        <figure class="hover_effect"><figcaption>
            <img loading="lazy" decoding="async" src="{{ '/img/features/consulting_services.png' | relative_url }}" alt="">
            <h3>Talk It Through</h3>
            <p>A 1-1 call about your product, your licensing models and the plan that fits.</p>
            <p class="NL_home_link"><a href="{{ '/contact/#contact' | relative_url }}"{% if site.calendly_enabled %} onclick="Calendly.initPopupWidget({url: 'https://calendly.com/netlicensing/netlicensing-demo?primary_color=7B2A10'});return false;"{% endif %}>Book a call &rarr;</a></p>
        </figcaption></figure>
    </div>
    </div>
</section>

<!-- Contact Section -->
<section id="contact" class="NL_home_section">
    <div class="container">
        <div class="row">
            <header class="col-lg-12 text-center NL_home_head">
                <div id="contact-form-submitted" class="alert alert-success" style="display: none;" role="status" tabindex="-1">
                    Thank you, your message has been sent. We will reply by email.
                </div>
                <h2>Send Us a Message</h2>
                <p>Fields marked * are required. We reply by email.</p>
            </header>
        </div>
        <div class="row">
{% include contact-crm.html %}
        </div>
    </div>
</section>

<script>
    var searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('status') === 'submitted') {
        var sent = document.getElementById('contact-form-submitted');
        sent.style.display = "block";
        // The form sits below the fold: bring the confirmation into view after returning from the CRM.
        window.addEventListener('load', function () {
            sent.scrollIntoView({block: 'center'});
            sent.focus({preventScroll: true});
        });
    }
</script>
