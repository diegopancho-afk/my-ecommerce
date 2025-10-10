# My E-commerce

A modern e-commerce application built with Next.js, Supabase, and Tailwind CSS.

## 🚀 Features

- **Next.js 14** with App Router and TypeScript
- **Supabase** for backend services (database, auth, storage)
- **Tailwind CSS** for styling
- **TypeScript** for type safety
- **ESLint** for code quality

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
   - Copy `.env.example` to `.env.local`
   - Update the Supabase credentials with your project details

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔧 Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Get your project URL and anon key from the project settings
3. Update `.env.local` with your credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

## 📁 Project Structure

```
src/
├── app/                 # Next.js App Router
│   ├── globals.css     # Global styles with Tailwind
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Home page
├── components/         # Reusable components
└── lib/
    └── supabase.ts     # Supabase client configuration
```

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🎨 Styling

This project uses Tailwind CSS for styling. The configuration is in `tailwind.config.js` and global styles are in `src/app/globals.css`.

## 📚 Next Steps

- Set up your Supabase database schema
- Implement authentication
- Create product catalog
- Add shopping cart functionality
- Implement checkout process
- Add payment integration

Happy coding! 🎉



