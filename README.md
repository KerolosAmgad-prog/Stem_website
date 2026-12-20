# EGTS frontend

Responsive multi-page site concept for Engineering Group for Technical Services. The app uses Next.js App Router, React, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React icons, and local TypeScript mock data.

## Start locally

Install dependencies with `npm install`, then run `npm run dev` and open `http://localhost:3000`.

## Pages

- `/` Home
- `/about` Company overview and partner brands
- `/products` Filterable products
- `/products/[slug]` Product details
- `/projects` Project portfolio mockup
- `/contact` Contact information and frontend-only enquiry form

Product and project details live in `src/data/`. Image paths are local references into `public/`. Add your source files to `Assets/`; the asset checklist and recommended filenames are in `Assets/README.md`. Once you add them, they can be moved into the matching `public/images`, `public/brands`, and `public/products` folders and the data paths updated.

The enquiry form is presentation-only and does not transmit or store data. Project descriptions are mock content pending approved EGTS case study details.
