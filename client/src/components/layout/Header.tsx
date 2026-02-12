import { useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuItem 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Search, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "./NotificationBell";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

export function Header() {
  const [searchValue, setSearchValue] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [, setLocation] = useLocation();

  const handleSearchSubmit = useCallback(() => {
    if (searchValue.trim().length >= 2) {
      setLocation(`/search?q=${encodeURIComponent(searchValue.trim())}`);
      setSearchValue("");
    }
  }, [searchValue, setLocation]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearchSubmit();
  }, [handleSearchSubmit]);

  return (
    <header className="relative flex h-16 shrink-0 items-center gap-2 border-b bg-background px-6 sticky top-0 z-10 transition-all">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:text-[#003467] focus:px-4 focus:py-2 focus:rounded focus:shadow-lg focus:text-sm focus:font-medium" data-testid="link-skip-content">
        Ir para conteúdo principal
      </a>
      <div className="flex items-center gap-2 mr-4">
        <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-primary transition-colors" />
      </div>
      
      <div className="flex-1 flex items-center gap-4">
        <div className="relative w-full max-w-md hidden md:block">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Buscar requisições, empresas, propostas..." 
            className="w-full bg-muted/30 pl-10 h-10 border-transparent hover:bg-muted/50 focus-visible:bg-background focus-visible:ring-1 focus-visible:ring-primary/20 transition-all rounded-full"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={handleKeyDown}
            data-testid="input-global-search"
            aria-label="Busca global"
          />
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="md:hidden text-muted-foreground hover:text-primary"
          onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
          data-testid="button-mobile-search"
          aria-label="Abrir busca"
        >
          <Search className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-full hidden sm:flex" aria-label="Ajuda">
          <HelpCircle className="h-5 w-5" />
        </Button>

        <NotificationBell />
        
        <div className="h-8 w-px bg-border mx-2 hidden sm:block" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full ring-2 ring-transparent hover:ring-primary/10 transition-all p-0 overflow-hidden" aria-label="Menu do usuário">
              <Avatar className="h-9 w-9">
                <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
                <AvatarFallback className="bg-primary/10 text-primary font-bold">AD</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">Admin User</p>
                <p className="text-xs leading-none text-muted-foreground">admin@ahlex.com</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Meu Perfil</DropdownMenuItem>
            <DropdownMenuItem>Preferências</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive">
              <a href="/api/logout">Sair</a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {mobileSearchOpen && (
        <div className="absolute top-full left-0 right-0 bg-background border-b px-4 py-2 md:hidden z-50" data-testid="mobile-search-bar">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar..."
              className="w-full pl-10 h-10 rounded-full"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => {
                handleKeyDown(e);
                if (e.key === "Enter") setMobileSearchOpen(false);
              }}
              autoFocus
              data-testid="input-mobile-search"
              aria-label="Busca mobile"
            />
          </div>
        </div>
      )}
    </header>
  );
}
