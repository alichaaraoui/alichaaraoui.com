---
title: Sublime MediSpa
year: 2026
category: software
blurb: a skin clinic's website, shop and studio
order: -0.75
href: https://sublimemedispa.com
hero: 00-walkthrough.mp4
cover: 01-home.jpg
card: 00-walkthrough.mp4
role: End to end. Design, front end, Shopify theme and Studio
stack: HTML, CSS, JavaScript, Python, Shopify Liquid, Shopify App Bridge, Vagaro
status: Live at sublimemedispa.com, 2026
---

**Sublime MediSpa is a laser and skin clinic in Nepean, Ottawa, and its website
was spread across WordPress, a separate Shopify shop and Vagaro booking.** I
redesigned and rebuilt the whole thing as one site that runs inside her Shopify
store, and built Studio so the owner can change banners, promotions, prices and
photos herself without touching code.

[Visit the site ↗](https://sublimemedispa.com)

## The brief

The old site had 20 treatment pages, 19 skin concerns, 64 products and 180
blog posts living in three different systems, with a different look in each.
The new one had to keep all of it, keep her colours and her Raleway type, and
make one thing easy: you come in with a concern and leave knowing which
treatment and which products are for you.

## Design

![the home page, a rotating card of whatever she is promoting](01-home.jpg)

I went through a lot of directions before landing on this one: photo cards with
rounded corners, large light type with one word in gold italic, pills for every
action, and almost no lines. The phone number, Book and the bag are on every
screen, because those are what people actually come for.

![every treatment, by what it does](02-treatments.jpg)

## Concern finder

![start from what you want to fix](03-concerns.jpg)

The core of the site. Pick a concern from a row of photos and a sheet slides up
with what causes it, the treatments that help and the products she recommends
for home care, each linking through to its page.

## Treatment pages

![one template for all 20 treatments, with her real prices](04-treatment.jpg)

Every treatment page is generated from the same template and her content: the
details fold open in cards, and a dark side box keeps the free consultation,
the new client offer, the phone number and the full price list in reach.

## Shop and booking

![64 products, read live from her Shopify catalogue](05-shop.jpg)

The shop reads straight from her Shopify catalogue, so stock and prices are
always right, and checkout is Shopify's own. Booking stays in Vagaro, which
she already runs the clinic on.

![](06-product.jpg)

## Studio

![Studio, inside Shopify admin](07-studio-prices.jpg)

The owner should never need me to change a price. Studio is a private Shopify
app, so she opens it from Shopify admin with her normal login on any laptop.
She edits banners (with start and end dates, so a holiday offer goes up and
comes down on its own), promotions, every treatment price, the treatments menu
and the photos, previews her draft, and publishes. Publishing saves to her
store and the site updates straight away, with the last versions kept so any
change can be undone.

![analytics, bookings and shop sales in one place (sample data)](08-studio-analytics.jpg)

## How it's built

I built the site first as plain HTML, CSS and JavaScript, then wrote a Python
converter that turns it into a Shopify Online Store 2.0 theme, so the store
runs exactly what I designed. The old WordPress addresses all redirect to their
new pages, so nothing she had ranking on Google was lost.

![](09-phone.jpg)
