"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, BombIcon, User, LogOut } from "lucide-react";
import { usePathname, useRouter } from 'next/navigation';
import { cn } from "@/lib/utils";
import { useUser } from "@/firebase";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getAuth, signOut } from "firebase/auth";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

const navLinks = [
  { href: "/leaderboard", label: "Leaderboard" },
];

export function Header() {
  const pathname = usePathname();
  const { user, isUserLoading } = useUser();
  const auth = getAuth();
  const router = useRouter();

  const handleLogout = () => {
    signOut(auth);
    router.push('/');
  };
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return "?";
    const names = name.split(' ');
    if (names.length > 1) {
      return names[0][0] + names[names.length - 1][0];
    }
    return name.slice(0, 2);
  }


  const NavLinks = ({ className }: { className?: string }) => (
    <nav className={cn("flex items-center gap-4 lg:gap-6", className)}>
      {navLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "transition-colors hover:text-foreground/80 text-lg font-medium",
            pathname === link.href ? "text-foreground" : "text-foreground/60"
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl mr-auto">
          <BombIcon className="h-7 w-7 text-primary" />
          <span className="font-headline">BlastGrid</span>
        </Link>
        <div className="hidden md:flex items-center gap-6">
          <NavLinks />
        </div>
        <div className="flex items-center gap-4">
          {!isUserLoading && (
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                 <>
                  <Button onClick={handleLogout} variant="ghost">
                    <LogOut className="mr-2" />
                    Sign Out
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                       <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                         <Avatar className="h-9 w-9">
                           <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? ''} />
                           <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                         </Avatar>
                       </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">
                            {user.displayName || user.email}
                          </p>
                          <p className="text-xs leading-none text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                    </DropdownMenuContent>
                  </DropdownMenu>
                 </>
              ) : (
                <>
                  <Link href="/login" passHref>
                    <Button variant="ghost">Login</Button>
                  </Link>
                  <Link href="/signup" passHref>
                    <Button>Sign Up</Button>
                  </Link>
                </>
              )}
            </div>
          )}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <div className="flex flex-col gap-6 pt-10">
                  <NavLinks className="flex-col !items-start gap-6" />
                   <div className="flex flex-col gap-4 mt-4 border-t pt-6">
                      {user ? (
                        <>
                           <Button onClick={handleLogout} variant="ghost" className="justify-start p-0 text-foreground/60 hover:text-foreground/80">
                            Sign out
                           </Button>
                        </>
                      ) : (
                        <>
                          <Link href="/login" className="text-foreground/60 hover:text-foreground/80">Login</Link>
                          <Link href="/signup" className="text-foreground/60 hover:text-foreground/80">Sign Up</Link>
                        </>
                      )}
                    </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
