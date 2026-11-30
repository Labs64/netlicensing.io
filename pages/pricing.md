---
layout: page
title: "Software Licensing Pricing"
description: "NetLicensing pricing: a free Community plan, Basic and Premium billed annually, and Select for specific needs. 30-day Premium trial, no credit card."
last_modified_at: 2026-11-28
permalink: "/pricing/"
tags:
- Pricing
- Plan
- Free
- Enterprise
- FAQ
---
{%- comment -%}
  Promo offer: dates, discount and promo code live in _config.yml (promo).
  The markup is built until the end date; js/promo.js switches it on and off in the
  browser, so the offer starts and ends on time without a rebuild.
  data-promo-on = visible during the offer, data-promo-off = visible outside it.
{%- endcomment -%}
{% include promo-state.html %}
{% assign basic_eur = 120 %}
{% assign premium_eur = 380 %}
{% if promo_live %}
{% assign promo_keep = 100 | minus: promo.discount_percent %}
{%- comment -%} Monthly offer price rounded up to whole euros, so checkout is never higher than shown. {%- endcomment -%}
{% assign basic_offer = basic_eur | times: promo_keep | plus: 99 | divided_by: 100 %}
{% assign premium_offer = premium_eur | times: promo_keep | plus: 99 | divided_by: 100 %}
{% assign basic_save = basic_eur | minus: basic_offer | times: 12 %}
{% assign premium_save = premium_eur | minus: premium_offer | times: 12 %}
{% endif %}

<div class="row NL_banner">
    <div class="col-md-6 col-md-offset-3 NL_about_page">
        <h1>Grow better with the right plan</h1>
        <span>Start free. Plans scale with the products and customers you license, the licensing models you need and the support you want. Upgrade at any time.</span>
        {%- if promo_live %}
        <p class="NL_banner_offer" data-promo-on hidden>{{ promo.name }}: {{ promo.discount_percent }}% off the first year of paid plans for new customers until {{ promo.end | date: "%B&nbsp;%-d" }}, with code {{ promo.code }}.</p>
        {%- endif %}
    </div>
</div>

<div class="row NL_block NL_block_center NL_pricing_intro">
    {% include plan-picker.html %}
</div>

{% assign plan_products = site.data.pricing | where: "name", "Active Products" | first %}
{% assign plan_customers = site.data.pricing | where: "name", "Active Customers" | first %}
{% assign basic_pack = plan_customers.packs.basic %}
{% assign basic_max_customers = basic_pack.size | times: basic_pack.max | plus: plan_customers.basic %}
<div class="row NL_block NL_pricing">
    <div class="col-md-15 col-sm-3">
        <div class="NL_price_captions">
            <h3 class="NL_price_captions_spacer" aria-hidden="true"> &#160; <br/> &#160; <br/> &#160; <br/> &#160; <br/> &#160;</h3>
            <ul>
                {% for feature in site.data.pricing %}
                <li{% if feature.packs %} class="NL_price_row_packs"{% elsif feature.tall %} class="NL_price_row_tall"{% endif %}>
                    {{ feature.name }}
                    {% if feature.description %}
                    <button type="button" class="NL_pricing_tooltip" data-toggle="tooltip" data-placement="right"
                            title="{{ feature.description | strip_html | escape }}" aria-label="About {{ feature.name | escape }}">
                        <i class="fa fa-question-circle" aria-hidden="true"></i>
                    </button>
                    {% endif %}
                </li>
                {% endfor %}
            </ul>
        </div>
    </div>

    <div class="col-md-15 col-sm-3">
        <div class="NL_price_features NL_price_regular" id="plan-free" data-plan="free" data-price="0" data-products="{{ plan_products.free }}" data-customers="{{ plan_customers.free }}">
            <h3><strong class="NL_plan_name">Community</strong><br/>Quick and simple for community projects</h3>
            <div class="NL_price_tag">0 € / month</div>
            <div class="NL_price_tag_sub">&nbsp;</div>
            <div class="NL_btn NL_btn_pricing NL_btn_top">
                <a href="https://ui.netlicensing.io/#/register?utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign=netlicensing.io_pricing&utm_content=free-top"
                   class="NL_button button_main NL_dark_btn" data-plan-cta>Register Now for FREE</a>
                <p class="NL_btn_note">No credit card required</p>
            </div>
            {% include pricing-features.html plan="free" %}

            <div class="NL_btn NL_btn_pricing">
                <a href="https://ui.netlicensing.io/#/register?utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign=netlicensing.io_pricing&utm_content=free"
                   class="NL_button button_main NL_dark_btn">Register Now for FREE</a>
                <p class="NL_btn_note">No credit card required</p>
            </div>
        </div>
    </div>

    <div class="col-md-15 col-sm-3">
        <div class="NL_price_features NL_price_regular" id="plan-basic" data-plan="basic" data-price="{{ basic_eur }}"{% if promo_live %} data-offer-price="{{ basic_offer }}"{% endif %} data-pack-size="{{ plan_customers.packs.basic.size }}" data-pack-price="{{ plan_customers.packs.basic.price }}" data-pack-max="{{ plan_customers.packs.basic.max }}" data-products="{{ plan_products.basic }}" data-customers="{{ plan_customers.basic }}">
            <h3><strong class="NL_plan_name">Basic</strong><br/>For startups and growing businesses</h3>
            <div class="NL_price_tag"{% if promo_live %} data-promo-off{% endif %}><span class="NL_nowrap">120 €</span> <span class="NL_nowrap">/ month</span></div>
            <div class="NL_price_tag_sub"{% if promo_live %} data-promo-off{% endif %}>billed annually<br>{{ basic_eur | times: 12 }} € per year</div>
            {%- if promo_live %}
            <div class="NL_price_tag" data-promo-on hidden><s class="NL_promo_old">120 €</s> <span class="NL_nowrap">{{ basic_offer }} €</span> <span class="NL_nowrap">/ month<sup>*</sup></span></div>
            <div class="NL_price_tag_sub" data-promo-on hidden>billed annually, first year<br>up to {{ basic_offer | times: 12 }} € · offer&nbsp;ends&nbsp;{{ promo.end | date: "%b&nbsp;%-d" }}</div>
            {%- endif %}
            <div class="NL_btn NL_btn_pricing NL_btn_top">
                <a href="https://ui.netlicensing.io/#/register?utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign=netlicensing.io_pricing&utm_content=basic-top"
                   {% if promo_live %}data-promo-href="https://ui.netlicensing.io/#/register?promoCode={{ promo.code }}&utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign={{ promo.campaign }}&utm_content=basic-top" {% endif %}class="NL_button button_main NL_dark_btn" data-plan-cta>Start Free Trial</a>
                <p class="NL_btn_note">30-day Premium trial. No credit card required</p>
            </div>
            {% include pricing-features.html plan="basic" %}

            <div class="NL_btn NL_btn_pricing">
                <a href="https://ui.netlicensing.io/#/register?utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign=netlicensing.io_pricing&utm_content=basic"
                   {% if promo_live %}data-promo-href="https://ui.netlicensing.io/#/register?promoCode={{ promo.code }}&utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign={{ promo.campaign }}&utm_content=basic" {% endif %}class="NL_button button_main NL_dark_btn">Start Free Trial</a>
                <p class="NL_btn_note">30-day Premium trial. No credit card required</p>
                {%- if promo_live %}
                <p class="NL_btn_note" data-promo-on hidden><sup>*</sup> {{ promo.name }}: Save {{ basic_save }} € in year one. New customers, code {{ promo.code }} is applied at sign-up.</p>
                {%- endif %}
            </div>
        </div>
    </div>

    <div class="col-md-15 col-sm-3">
        <div class="NL_price_features NL_price_promo" id="plan-premium" data-plan="premium" data-price="{{ premium_eur }}"{% if promo_live %} data-offer-price="{{ premium_offer }}"{% endif %} data-pack-size="{{ plan_customers.packs.premium.size }}" data-pack-price="{{ plan_customers.packs.premium.price }}" data-products="{{ plan_products.premium }}" data-customers="{{ plan_customers.premium }}">
            <h3><strong class="NL_plan_name">Premium</strong><br/>Full featured for comprehensive products</h3>
            <div class="NL_price_tag"{% if promo_live %} data-promo-off{% endif %}><span class="NL_nowrap">380 €</span> <span class="NL_nowrap">/ month</span></div>
            <div class="NL_price_tag_sub"{% if promo_live %} data-promo-off{% endif %}>billed annually<br>{{ premium_eur | times: 12 }} € per year</div>
            {%- if promo_live %}
            <div class="NL_price_tag" data-promo-on hidden><s class="NL_promo_old">380 €</s> <span class="NL_nowrap">{{ premium_offer }} €</span> <span class="NL_nowrap">/ month<sup>*</sup></span></div>
            <div class="NL_price_tag_sub" data-promo-on hidden>billed annually, first year<br>up to {{ premium_offer | times: 12 }} € · offer&nbsp;ends&nbsp;{{ promo.end | date: "%b&nbsp;%-d" }}</div>
            {%- endif %}
            <div class="NL_btn NL_btn_pricing NL_btn_top">
                <a href="https://ui.netlicensing.io/#/register?utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign=netlicensing.io_pricing&utm_content=premium-top"
                   {% if promo_live %}data-promo-href="https://ui.netlicensing.io/#/register?promoCode={{ promo.code }}&utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign={{ promo.campaign }}&utm_content=premium-top" {% endif %}class="NL_button button_main NL_dark_btn" data-plan-cta>Start Free Trial</a>
                <p class="NL_btn_note">30-day Premium trial. No credit card required</p>
            </div>
            {% include pricing-features.html plan="premium" %}

            <div class="NL_btn NL_btn_pricing">
                <a href="https://ui.netlicensing.io/#/register?utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign=netlicensing.io_pricing&utm_content=premium"
                   {% if promo_live %}data-promo-href="https://ui.netlicensing.io/#/register?promoCode={{ promo.code }}&utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign={{ promo.campaign }}&utm_content=premium" {% endif %}class="NL_button button_main NL_dark_btn">Start Free Trial</a>
                <p class="NL_btn_note">30-day Premium trial. No credit card required</p>
                {%- if promo_live %}
                <p class="NL_btn_note" data-promo-on hidden><sup>*</sup> {{ promo.name }}: Save {{ premium_save }} € in year one. New customers, code {{ promo.code }} is applied at sign-up.</p>
                {%- endif %}
            </div>
        </div>
    </div>

    <div class="col-md-15 col-sm-3">
        <div class="NL_price_features NL_price_regular" id="plan-enterprise" data-plan="enterprise">
            <h3><strong class="NL_plan_name">Select</strong><br/>Advanced functionality for specific requirements</h3>
            <div class="NL_price_tag">Custom quote</div>
            <div class="NL_price_tag_sub">Extends Basic or Premium</div>
            <div class="NL_btn NL_btn_pricing NL_btn_top">
                <a href="https://l64.cc/questionnaire" target="_blank" rel="noopener" class="NL_button button_main NL_dark_btn" data-plan-cta>Get a Quote</a>
            </div>
            {% include pricing-features.html plan="enterprise" %}

            <div class="NL_btn NL_btn_pricing">
                <a href="https://l64.cc/questionnaire" target="_blank" rel="noopener" class="NL_button button_main NL_dark_btn">Get a Quote</a>
            </div>
        </div>
    </div>
</div>

<div class="row">
    <div class="col-md-12 NL_form_light NL_block">
        <div class="col-md-8 col-md-offset-2 NL_form_light_text">
            <h2>Licensing at Company Scale?</h2>
            <span>NetLicensing Enterprise: self-hosted, or managed in the AWS location you choose, with SSO, audit log and a 99.5% SLA.<br>Custom development, priority feature requests and a technical manager for your rollout.</span>

            <div class="row NL_cta_row">
                <div class="col-sm-6 col-sm-offset-3">
                    <a href="/enterprise/" class="NL_button button_main NL_dark_btn NL_wide_btn">
                        <i class="fa fa-building-o"></i>Explore Enterprise
                    </a>
                </div>
            </div>
        </div>
    </div>
</div>

<div id="faq" class="row NL_block">
    <h2 class="col-md-12">Pricing Questions, Answered</h2>
</div>

{%- if promo_live %}
<div data-promo-on hidden>
<div class="row NL_FAQ">
    <div class="col-md-5 col-md-offset-1">
        <h3>Who can use the {{ promo.name }} offer?</h3>

        <p>New customers who register with promo code <strong>{{ promo.code }}</strong> between {{ promo.start | date: "%B %-d, %Y" }} and {{ promo.end | date: "%B %-d, %Y" }}. The offer does not apply to upgrades of existing accounts.</p>
    </div>
    <div class="col-md-4 col-md-offset-1">
        <h3>Does the {{ promo.discount_percent }}% also apply to renewals?</h3>

        <p>No. It reduces the price of the first year of our paid plans. After that the regular plan price applies. Prefer an invoice to the checkout - <a title="Contact" href="/contact/">Contact us</a> and mention the code.</p>
    </div>
</div>
</div>
{%- endif %}

<div class="row NL_FAQ">
    <div class="col-md-5 col-md-offset-1">
        <h3>Can I use NetLicensing for free?</h3>

        <p>Yes. The Community plan is free, with lower limits and fewer licensing models than the paid plans. You can upgrade whenever you need more.</p>
    </div>
    <div class="col-md-4 col-md-offset-1">
        <h3>What is included in the free Premium trial?</h3>

        <p>For 30 days you get all Premium functionality, except the Premium limits on products, product modules and customers. After 30 days your account stays active and moves to the Community plan, unless you upgrade.</p>
    </div>
</div>

<div class="row NL_FAQ">
    <div class="col-md-5 col-md-offset-1">
        <h3>Do I need a credit card to sign up?</h3>

        <p>No. We do not collect credit card information when you sign up, neither for the free Community plan nor for the 30-day trial of all features.</p>
    </div>
    <div class="col-md-4 col-md-offset-1">
        <h3>Can I cancel at any time?</h3>

        <p>Yes. You can cancel your plan at any time and will not be charged again. Your annual payment is refunded pro-rata.</p>
    </div>
</div>

<div class="row NL_FAQ">
    <div class="col-md-5 col-md-offset-1">
        <h3>Can I add more customers to my plan?</h3>

        <p>Yes, on Basic and Premium. Basic includes {{ plan_customers.basic }} customers, and you can add up to {{ basic_pack.max }} packs of {{ basic_pack.size }} customers for {{ basic_pack.price }} € per month each, up to {{ basic_max_customers }} customers in total. Premium includes {{ plan_customers.premium }} customers, and each pack adds {{ plan_customers.packs.premium.size }} more for {{ plan_customers.packs.premium.price }} € per month. Packs come on top of your plan price. To add one, <a title="Contact" href="/contact/">contact us</a>.</p>
    </div>
    <div class="col-md-4 col-md-offset-1">
        <h3>What if I have even more customers?</h3>

        <p>Community stays at {{ plan_customers.free }} customers. Above {{ basic_max_customers }} customers on Basic, move to Premium. With Select, the limits are set to match your needs - <a title="Contact" href="/contact/">talk to us</a>.</p>
    </div>
</div>

<div class="row NL_FAQ">
    <div class="col-md-5 col-md-offset-1">
        <h3>What happens if I use more API calls than my plan includes?</h3>

        <p>Going over never blocks license validation. If you regularly need more, choose a higher plan.</p>
    </div>
    <div class="col-md-4 col-md-offset-1">
        <h3>What counts as an API call?</h3>

        <p>Every request to the NetLicensing API counts, for example a license validation or a license update. The number is per account and calendar month, across all your products. <a href="https://netlicensing.io/wiki/faq-api-rate-limit">How to use fewer calls</a>.</p>
    </div>
</div>

<div class="row NL_FAQ">
    <div class="col-md-5 col-md-offset-1">
        <h3>Are there hidden costs or extra charges?</h3>

        <p>No. NetLicensing won’t charge you any setup fees or monthly fees if you are using a free plan. On paid plans, customer packs are optional and cost the listed price.
            The selected payment service provider may charge an internet gateway fee and/or a processing fee.</p>
    </div>
    <div class="col-md-4 col-md-offset-1">
        <h3>Do you support early-stage startups & nonprofits?</h3>

        <p>NetLicensing is proud to support people doing great things in the world. That’s why we offer significant discounts for eligible startups and nonprofits.</p>
    </div>
</div>

<div class="row NL_FAQ">
    <div class="col-md-5 col-md-offset-1">
        <h3>Where is my data stored, and is it safe?</h3>

        <p>NetLicensing is run by Labs64 GmbH in Munich, Germany, and the shared cloud is hosted on AWS in EU / Ireland. With Select and Enterprise, you can choose the AWS location of a managed dedicated environment. Your data is backed up regularly, all web and API traffic is encrypted, and you can have your data deleted at any time. <a href="{{ '/trust/' | relative_url }}">Trust and privacy details</a>.</p>
    </div>
    <div class="col-md-4 col-md-offset-1">
        <h3>I have more questions. Who do I ask?</h3>

        <p>Please <a title="Contact" href="/contact/">contact us</a>{% if site.calendly_enabled %} or <a href="/contact/" onclick="Calendly.initPopupWidget({url: 'https://calendly.com/netlicensing/netlicensing-demo?primary_color=7B2A10'});return false;">book a 1-1 call</a>{% endif %} and we can put together something that fits your
            specific needs.</p>
    </div>
</div>

<div class="row">
    <div class="col-md-12 NL_form_light NL_block">
        <div class="col-md-8 col-md-offset-2 NL_form_light_text">
            <h2>Start Licensing Your Product</h2>
            <span>The Community plan is free, and the 30-day Premium trial needs no credit card.</span>
            <div class="NL_cta_center NL_cta_group">
                <a href="https://ui.netlicensing.io/#/register?utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign=netlicensing.io_pricing&utm_content=closing"{% if promo_live %} data-promo-href="https://ui.netlicensing.io/#/register?promoCode={{ promo.code }}&utm_source=netlicensing.io_pricing&utm_medium=website&utm_campaign={{ promo.campaign }}&utm_content=closing"{% endif %} class="NL_button button_main NL_dark_btn"><i class="fa fa-user-plus"></i>Sign Up Free</a>
                <a href="{{ '/contact/' | relative_url }}" class="NL_button button_main NL_dark_btn"><i class="fa fa-envelope"></i>Contact us</a>
            </div>
        </div>
    </div>
</div>
<script src="{{ '/js/plan-strip.js' | prepend: site.baseurl }}?v={{ site.time | date: '%Y%m%d%H%M' }}" defer></script>
