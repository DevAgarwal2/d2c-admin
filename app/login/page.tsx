import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login } from "@/app/actions";
import { LockKeyhole } from "lucide-react";

export const metadata = {
  title: "Sign in | Shreeyam Admin",
};

export default function LoginPage() {
  return (
    <div className="grid min-h-screen bg-cream lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-terracotta p-10 text-cream lg:flex">
        <div className="relative z-10 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mandala-seal.webp"
            alt=""
            width={52}
            height={52}
            className="h-13 w-13 rounded-full border border-cream/35 object-cover"
          />
          <div>
            <p className="font-display text-2xl font-semibold leading-none tracking-[0.02em]">SHREEYAM</p>
            <p className="mt-0.5 text-[0.58rem] font-bold uppercase tracking-[0.22em] text-cream/70">
              Handicrafts · Store Admin
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="font-display text-[3.6rem] leading-[0.92]">
            Everything in your store,
            <br />
            in one calm place.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-cream/80">
            Update products, collections, website text, photos and reviews — and see the change on the storefront
            right away.
          </p>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mandala-seal.webp"
          alt=""
          className="pointer-events-none absolute -bottom-24 -right-24 h-[26rem] w-[26rem] rounded-full object-cover opacity-20 mix-blend-luminosity"
        />
        <p className="relative z-10 text-xs text-cream/65">Handcrafted in Gujarat, India</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mandala-seal.webp"
              alt=""
              width={48}
              height={48}
              className="h-12 w-12 rounded-full border border-ink/10 object-cover"
            />
            <div>
              <p className="font-display text-2xl font-semibold leading-none tracking-[0.02em]">SHREEYAM</p>
              <p className="mt-0.5 text-[0.56rem] font-bold uppercase tracking-[0.22em] text-ink/55">
                Handicrafts · Store Admin
              </p>
            </div>
          </div>

          <p className="flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.18em] text-terracotta">
            <LockKeyhole className="h-4 w-4" />
            Store admin
          </p>
          <h2 className="mt-3 font-display text-[2.8rem] leading-none">Welcome back</h2>
          <p className="mt-2 text-sm text-ink/60">Sign in with your admin credentials to manage the store.</p>

          <form action={login} className="mt-8 space-y-5 border border-ink/15 bg-cream-soft p-5 sm:p-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold">Email</Label>
              <Input id="email" name="email" type="email" placeholder="admin@example.com" className="h-11" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-semibold">Password</Label>
              <Input id="password" name="password" type="password" className="h-11" required />
            </div>
            <Button type="submit" size="lg" className="h-12 w-full">
              Sign in
            </Button>
            <p className="text-center text-xs text-ink/50">Authorised store owners only.</p>
          </form>
        </div>
      </div>
    </div>
  );
}
