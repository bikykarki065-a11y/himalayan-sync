# Alpine Guides Hub

I am attaching my project zip file (himalayan-sync.zip). Please retain my existing React 18 + Vite + react-router-dom setup, existing Supabase migrations, edge functions, and AdminLayout intact.

Please implement the following updates:

1. Compact Alpine Guides Layout & CRUD:

   - Redesign GuideCard.jsx so image containers have a compact fixed height (h-48) to reduce card size on /about#team.

   - Connect GuideCard to the alpine_guides table in Supabase to dynamically render photos, name, role, experience_badge, and social links (Facebook, Instagram, LinkedIn).

   - In the existing Admin Dashboard, add/update the Alpine Guides manager to allow full CRUD (Add, Edit, Delete, Reorder position via display_order, upload photos to Supabase Storage, and update social URLs).

2. Homepage & Navigation Cleanup:

   - Remove the 'Affiliations & Sustainability' and 'Our Green Practices in the Mountains' sections completely from Home.jsx.

   - Ensure these sections render exclusively on their dedicated sub-routes: /our-affiliations (Affiliations.jsx) and /sustainability-policy (Sustainability.jsx).

   - Update Navbar.jsx under the 'Company' dropdown menu so 'Our Affiliations' and 'Sustainability Policy' route directly to these separate pages.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6eb39463-abb1-43f4-8ccc-16b1dc88e4f3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
