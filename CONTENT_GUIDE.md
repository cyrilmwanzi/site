# Scace Content Editor Guide

Welcome! You can update nearly all copy, navigation links, pricing, blog posts, industry playbooks, images, and SEO metadata on **scace.io** inside **Sanity Studio**—no code changes required.

Open Studio at **`/studio`** (sign in with your invited Sanity account).

---

## 1. Studio Navigation Groups

| Group             | What you edit here                                                                                                                                                                                                                                                                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Site**          | **Site Settings**: brand name, contact email/phone, regions label, copyright, main header navigation, header buttons, footer columns & links, compact footer links, social links, default pre-footer banner, and Organization SEO metadata.                                                                                                               |
| **Pages**         | One-of-a-kind page documents (**singletons**): **Home Page**, **Solutions Page**, **Industries Hub Page**, **Integrations Page**, **Pricing Page**, **Core Ledger (ERP) Page**, **Scace POS Page**, **Scace Production Page**, **Workforce Android Page**, **Blog Index & Labels**, **Demo Booking Page**, and **Downloads Page**, plus **Testimonials**. |
| **Solutions**     | The 6 configurable module cards displayed on `/solutions` (ordered by the `order` field).                                                                                                                                                                                                                                                                 |
| **Industries**    | Industry playbook detail pages (`/industries/<slug>`), ordered by `order`.                                                                                                                                                                                                                                                                                |
| **Integrations**  | Connector cards shown on `/integrations` and the Home page preview.                                                                                                                                                                                                                                                                                       |
| **Pricing**       | **Pricing Tiers** (Starter, Growth, Enterprise) and **Comparison Rows**.                                                                                                                                                                                                                                                                                  |
| **Blog**          | Field playbook articles shown on `/blogs` and `/blogs/<slug>`.                                                                                                                                                                                                                                                                                            |
| **SEO**           | Per-route **Page SEO** overrides (meta title, description, keywords, OG image, canonical path, and `noIndex`).                                                                                                                                                                                                                                            |
| **Demo requests** | Private form submissions captured from `/demo`. (Read-only for follow-up; never exposed publicly.)                                                                                                                                                                                                                                                        |

> **Singletons cannot be duplicated.** Each page inside **Site** and **Pages** opens its single live document directly.

---

## 2. Publishing & Fallback Rules

- Click **Publish** after editing—changes appear on the live site immediately.
- If a field is left **blank**, the site safely keeps its built-in default text rather than showing an empty gap.
- You can freely edit repeatable lists (navigation items, footer columns, pillars, FAQs, agenda bullets, form dropdown options, etc.) and drag to reorder them.

---

## 3. Hiding Sections (`hiddenSections`)

Main pages (**Home**, **Solutions**, **Scace POS**, **Scace Production**, **Workforce Android**) include an optional **Hidden Sections** group. Toggle any section to `true` to temporarily hide it without deleting your copy. All toggles default to visible (`false`).

---

## 4. Safe Link Rules

Every link field accepts **only**:

- An **internal path** starting with `/` (for example: `/pricing`, `/demo`, `/industries/bakery`), **or**
- A full **`https://`** URL (for example: `https://auth.scace.io/sign-up`).

Unsafe links (such as `javascript:`, `http://`, or `//domain`) are rejected by Studio validation and ignored on the site. External `https://` links automatically include safe `rel="noopener noreferrer"` attributes.

---

## 5. Images & Alt Text

- Every image upload accepts optional hotspot/cropping in Studio and automatically serves compressed **WebP** images via Sanity's CDN.
- **Alt text is required** on every uploaded image for accessibility and search rankings. Describe what is shown concisely (for example: _"Sunlit Nairobi bakery counter using Scace POS"_).
- If no image is uploaded yet, the site keeps displaying its built-in fallback asset.

---

## 6. SEO Best Practices

- **Meta Title**: Aim for **up to 60 characters**. Include the primary topic and `Scace`.
- **Meta Description**: Aim for **up to 160 characters**. Summarize the practical benefit clearly.
- **Social / OG Image**: Recommended `1200 × 630` px landscape image.
- **Hide from search (`noIndex`)**: Turn on only for pages you want excluded from search engines and `/sitemap.xml`.

---

## 7. What Intentionally Stays in Code

To keep the site reliable and interactive, a few technical pieces are managed by developers instead of Studio:

- Interactive sandbox sample fixtures (POS cart SKUs, Production batch templates, ERP demo transfers, and Workforce roster demo rows).
- Decorative animation timings and chart layout math.
- Accessibility chrome (`aria-label`s on icon-only buttons).
- Live GitHub release artifacts shown on `/downloads` (pulled automatically from `github.com/cyrilmwanzi/erpm`).
