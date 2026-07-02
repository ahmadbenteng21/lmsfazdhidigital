import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, Users } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Navbar sederhana */}
      <header className="border-b bg-white">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <GraduationCap className="h-6 w-6 text-primary" />
            <span>LearnHub</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/courses" className="hover:text-primary">
              Courses
            </Link>
            <Link
              href="/login"
              className="rounded-md border px-4 py-2 hover:bg-secondary"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:opacity-90"
            >
              Sign Up
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="container py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Belajar tanpa batas di <span className="text-primary">LearnHub</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Marketplace kursus online dari instruktur terbaik. Belajar keterampilan baru
            kapan saja, di mana saja.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:opacity-90"
            >
              Jelajahi Kursus <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/become-instructor"
              className="rounded-md border px-6 py-3 font-medium hover:bg-secondary"
            >
              Jadi Instruktur
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-secondary/30 py-16">
        <div className="container grid gap-8 sm:grid-cols-3">
          <FeatureCard
            icon={<BookOpen className="h-8 w-8 text-primary" />}
            title="Ribuan Kursus"
            description="Dari programming, desain, bisnis, hingga soft skills."
          />
          <FeatureCard
            icon={<GraduationCap className="h-8 w-8 text-primary" />}
            title="Sertifikat"
            description="Dapatkan sertifikat untuk setiap kursus yang kamu selesaikan."
          />
          <FeatureCard
            icon={<Users className="h-8 w-8 text-primary" />}
            title="Komunitas"
            description="Diskusi & Q&A dengan instruktur dan sesama siswa."
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-10">
        <div className="container text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} LearnHub. Made with Kiro.
        </div>
      </footer>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border bg-background p-6">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
