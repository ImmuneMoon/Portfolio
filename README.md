# Fulllion Creative Works - Portfolio

[![Live site](https://img.shields.io/website?url=https%3A%2F%2Ffulllioncreativeworks.com%2F&label=live%20site&up_message=online&down_message=offline)](https://fulllioncreativeworks.com/)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/UI-shadcn%2Fui-000000?logo=shadcnui&logoColor=white)
![Firebase App Hosting](https://img.shields.io/badge/Hosting-Firebase%20App%20Hosting-FFCA28?logo=firebase&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

A modern, responsive, and highly interactive personal portfolio website built to showcase my projects, skills, certifications, and technical guides.

🌍 **Live Site**: [https://fulllioncreativeworks.com/](https://fulllioncreativeworks.com/)

## ✨ Features

- **Modern UI/UX**: Clean light theme with a one-click dark mode and smooth micro-animations.
- **Projects Showcase**: Interactive project cards with expandable details, screenshots, and direct links to GitHub repositories and releases.
- **Dynamic Skills Section**: Categorized technical skills with custom SVG icons and smooth collapsible transitions.
- **Responsive Layout**: Fully optimized for desktop, tablet, and mobile viewing with a custom mobile navigation sheet.
- **Modern Aesthetics**: High-contrast, glassmorphism-inspired components.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (React)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/) & Custom SVGs
- **Language**: TypeScript

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Clone the repository
```bash
git clone https://github.com/ImmuneMoon/Portfolio.git
cd Portfolio
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run the development server
```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

## 📂 Project Structure

- `src/components/portfolio/` - Contains the core portfolio sections (Header, Hero, Projects, Skills, Guides, Certifications, etc.).
- `src/app/` - Next.js App Router layout and pages.
- `src/app/copyright/` - Copyright notices page: the designated DMCA agent (17 U.S.C. section 512(c)(2)) and how to send a notice or counter-notice. Linked from the footer.
- `src/lib/copyright-agent.ts` - The agent's details as filed with the US Copyright Office (DMCA-1088329). Change them only together with the filing.

## ✅ Checks

```bash
npm run build
npm run check:copyright
```

`check:copyright` reads the built pages and fails if `/copyright` does not show the four agent lines exactly as filed, or if the footer stops linking to it. Its expected values are kept separately in `scripts/check-copyright-page.mjs` on purpose.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
