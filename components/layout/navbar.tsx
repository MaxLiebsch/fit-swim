"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMobile } from "@/hooks/use-mobile";
import { NavbarProps } from "@/types/Navbar";
import { PayloadWrapper } from "@/types/PayloadWrapper";
import { TopicLink } from "@/types/TopicPage";
import { ChevronDown, Menu, Waves, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function Navbar({navbar, topics}: {navbar: PayloadWrapper<NavbarProps>; topics: TopicLink[]}) {
  const data = navbar.docs[0];
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isMobile = useMobile();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const renderMenuItem = (item: NavbarProps['menuItems'][0], onClick?: () => void) => {
    if (item.isButton) {
      return (
        <Button 
          asChild 
          className={`${item.buttonStyle?.backgroundColor} ${item.buttonStyle?.hoverColor}`}
          key={item.link}
        >
          <Link href={item.link} onClick={onClick}>{item.label}</Link>
        </Button>
      );
    }
    
    return (
      <Link
        key={item.link}
        href={item.link}
        className="text-sm font-medium"
        onClick={onClick}
      >
        {item.label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Waves className={`size-6 ${data.logo.color}`} />
          <span className="text-lg font-bold">{data.logo.text}</span>
        </Link>

        {isMobile ? (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMenu}
              aria-label="Toggle Menu"
            >
              {isMenuOpen ? (
                <X className="size-6" />
              ) : (
                <Menu className="size-6" />
              )}
            </Button>

            {isMenuOpen && (
              <div className="absolute inset-x-0 top-16 flex flex-col gap-4 border-b bg-background p-4">
                {topics.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <span className="text-sm font-medium text-muted-foreground">Angebote</span>
                    {topics.map((topic) => (
                      <Link
                        key={topic.href}
                        href={topic.href}
                        className="pl-4 text-sm font-medium"
                        onClick={toggleMenu}
                      >
                        {topic.title}
                      </Link>
                    ))}
                  </div>
                )}
                {data.menuItems.map((item) => renderMenuItem(item, toggleMenu))}
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center gap-6">
            <nav className="flex gap-6">
              {topics.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium">
                    Angebote
                    <ChevronDown className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    {topics.map((topic) => (
                      <DropdownMenuItem key={topic.href} asChild>
                        <Link href={topic.href}>{topic.title}</Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              {data.menuItems.map((item) => 
                !item.isButton && renderMenuItem(item)
              )}
            </nav>
            {data.menuItems.map((item) => 
              item.isButton && renderMenuItem(item)
            )}
          </div>
        )}
      </div>
    </header>
  );
}
