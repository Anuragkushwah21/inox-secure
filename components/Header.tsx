// "use client";

// import { useEffect, useRef, useState } from "react";
// import Link from "next/link";
// import {
//   Search,
//   ShoppingCart,
//   Heart,
//   User,
//   Menu,
//   X,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import { useCart } from "@/contexts/CartContext";
// import { useWishlist } from "@/contexts/WishlistContext";
// import { CartSidebar } from "./CartSidebar";
// import { AuthModal } from "./AuthModal";
// import { useSession } from "next-auth/react";
// import Logo from "@/public/logo-white.png";
// import Image from "next/image";

// export function Header() {
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [isCartOpen, setIsCartOpen] = useState(false);
//   const [isCartAnimating, setIsCartAnimating] = useState(false);
//   const [isAuthOpen, setIsAuthOpen] = useState(false);

//   const menuRef = useRef<HTMLDivElement | null>(null);
//   const ignoreClickRef = useRef(false);

//   const { state: cartState } = useCart();
//   const { state: wishlistState } = useWishlist();
//   const { data: session } = useSession();

//   const [categories, setCategories] = useState([]);
//   const [electronicsDropdown, setElectronicsDropdown] = useState([]);
//   const [appliancesDropdown, setAppliancesDropdown] = useState([]);
//   const [itProductsDropdown, setItProductsDropdown] = useState([]);
//   const [isSearchOpen, setIsSearchOpen] = useState(false);

//   // Fetch all categories for "All Products"
//   useEffect(() => {
//     async function fetchCategories() {
//       try {
//         const res = await fetch("/api/admin/categories");
//         const data = await res.json();
//         setCategories(data.AllCategories || []);
//       } catch (err) {
//         console.error("Error fetching categories:", err);
//       }
//     }
//     fetchCategories();
//   }, []);

//   // Fetch subcategories by slug
//   const fetchSubcategories = async (slug: string, setter: Function) => {
//     try {
//       const res = await fetch(`/api/categories/${slug}`);
//       const data = await res.json();
//       // console.log(`Subcategories for ${slug}:`, data);
//       if (data.subcategories) {
//         setter(
//           data.subcategories.map((sub: any) => ({
//             label: sub.name,
//             href: `/${slug}/${sub.slug}`,
//           }))
//         );
//       }
//     } catch (err) {
//       console.error(`Error fetching subcategories for ${slug}:`, err);
//     }
//   };

//   useEffect(() => {
//     fetchSubcategories("electronics", setElectronicsDropdown);
//     fetchSubcategories("appliances", setAppliancesDropdown);
//     fetchSubcategories("it-products", setItProductsDropdown);
//   }, []);

//   const menuItems = [
//     { label: "Home", href: "/", dropdown: [] },
//     { label: "Electronics", href: "/electronics", dropdown: electronicsDropdown },
//     { label: "Appliances", href: "/appliances", dropdown: appliancesDropdown },
//     { label: "IT Products", href: "/it-products", dropdown: itProductsDropdown },
//     {
//       label: "All Products",
//       href: "/products",
//       dropdown: categories.map((cat: any) => ({
//         label: cat.name,
//         href: `/${cat.slug}`,
//       })),
//     },
//     { label: "Services", href: "/service", dropdown: [] },
//   ];

//   useEffect(() => {
//     function handleClickOutside(e: MouseEvent) {
//       if (ignoreClickRef.current) {
//         ignoreClickRef.current = false;
//         return;
//       }
//       if (
//         menuRef.current &&
//         !menuRef.current.contains(e.target as Node) &&
//         !(e.target as HTMLElement).closest("#menu-toggle-btn")
//       ) {
//         setIsMenuOpen(false);
//       }
//     }

//     document.addEventListener("mousedown", handleClickOutside);
//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, []);

//   const toggleMenu = () => {
//     ignoreClickRef.current = true;
//     setIsMenuOpen((prev) => !prev);
//   };

//   const handleCartClick = () => {
//     if (!isCartOpen) {
//       setIsCartAnimating(true);
//       setIsCartOpen(true);
//     }
//   };

//   const handleCartClose = () => {
//     setIsCartAnimating(false);
//     setTimeout(() => setIsCartOpen(false), 300);
//   };

//   useEffect(() => {
//     document.body.style.overflow = isCartOpen ? "hidden" : "unset";
//     return () => {
//       document.body.style.overflow = "unset";
//     };
//   }, [isCartOpen]);

//   return (
//     <>
//       <header className="bg-[#0042ad] text-white sticky top-0 z-40">
//         <div className="bg-white w-full py-3 px-10 hidden md:block">
//           <div className="container mx-auto px-6 hidden md:block">
//             <div className="flex items-center justify-between text-sm text-black">
//               <div className="">
//                 <span className="font-medium">
//                   Get products delivered in minutes!
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="container mx-auto px-4 py-3">
//           <div className="flex items-center justify-between h-16">
//             <div className="flex items-center space-x-4">
//               <Button
//                 variant="ghost"
//                 size="icon"
//                 id="menu-toggle-btn"
//                 className="md:hidden text-white hover:bg-blue-600"
//                 onClick={toggleMenu}
//               >
//                 {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
//               </Button>

//               <Link href="/" className="flex items-center space-x-2">
//                 <div className="relative h-20 w-32">
//                   <Image src={Logo} alt="Variety Logo" fill className="object-contain" />
//                 </div>
//               </Link>
//             </div>

//             <nav className="hidden md:flex items-center space-x-8">
//               {menuItems.map((item) => (
//                 <div key={item.label} className="relative group">
//                   <Link href={item.href} className="hover:text-blue-200 flex items-center">
//                     {item.label}
//                     {item.dropdown.length > 0 && <span className="ml-1">▾</span>}
//                   </Link>

//                   {item.dropdown.length > 0 && (
//                     <div
//                       className="absolute left-0 mt-8 w-48 bg-white shadow-lg  z-50 opacity-0 invisible
//           group-hover:opacity-100 group-hover:visible transition"
//                     >
//                       {/* Transparent bridge for hover gap */}
//                       <div className="absolute -top-8 left-0 w-full h-8 bg-transparent"></div>

//                       {item.dropdown.map((drop) => (
//                         <Link
//                           key={drop.label}
//                           href={drop.href}
//                           className="block px-6 py-2 hover:bg-blue-600 hover:text-white text-black"
//                         >
//                           {drop.label}
//                         </Link>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               ))}
//             </nav>

//             <div className="flex items-center space-x-4">
//               {/* Search */}
//               <Button
//                 variant="ghost"
//                 size="icon"
//                 className="text-white hover:bg-blue-600"
//                 onClick={() => setIsSearchOpen(true)}
//               >
//                 <Search className="h-5 w-5" />
//               </Button>

//               <Button
//                 variant="ghost"
//                 size="icon"
//                 onClick={handleCartClick}
//                 className="relative text-white hover:bg-blue-600 hover:scale-105 transition-all duration-200"
//               >
//                 <ShoppingCart className="h-5 w-5" />
//                 {cartState.itemCount > 0 && (
//                   <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs min-w-[20px] h-5 flex items-center justify-center rounded-full">
//                     {cartState.itemCount}
//                   </Badge>
//                 )}
//               </Button>

//               {/* Wishlist */}
//               <Link
//                 href="/wishlist"
//                 className="hidden md:block"
//               >
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="relative text-white hover:bg-blue-600"
//                 >
//                   <Heart className="h-5 w-5" />
//                   {wishlistState.itemCount > 0 && (
//                     <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs min-w-[20px] h-5 flex items-center justify-center rounded-full">
//                       {wishlistState.itemCount}
//                     </Badge>
//                   )}
//                 </Button>
//               </Link>

//               {session ? (
//                 <Link href="/account">
//                   <Button variant="ghost" size="icon" className="text-white hover:bg-blue-600">
//                     <User className="h-5 w-5" />
//                   </Button>
//                 </Link>
//               ) : (
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="text-white hover:bg-blue-600"
//                   onClick={() => setIsAuthOpen(true)}
//                 >
//                   <User className="h-5 w-5" />
//                 </Button>
//               )}

//             </div>
//           </div>

//           {isMenuOpen && (
//             <div
//               ref={menuRef}
//               className="md:hidden py-4 border-t border-blue-600 animate-in slide-in-from-top-2"
//             >
//               <div className="flex flex-col space-y-4">
//                 <div className="relative">
//                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
//                   <Input
//                     placeholder="Search products..."
//                     className="pl-10 bg-white text-black border-0"
//                   />
//                 </div>

//                 <Link href="/" onClick={() => setIsMenuOpen(false)}>Home</Link>
//                 <Link href="/electronics" onClick={() => setIsMenuOpen(false)}>Electronics</Link>
//                 <Link href="/appliances" onClick={() => setIsMenuOpen(false)}>Appliances</Link>
//                 <Link href="/it-products" onClick={() => setIsMenuOpen(false)}>IT Products</Link>
//                 <Link href="/products" onClick={() => setIsMenuOpen(false)}>All Products</Link>
//                 <Link href="/service" onClick={() => setIsMenuOpen(false)}>Services</Link>
//               </div>
//             </div>
//           )}
//         </div>
//       </header>

//       {isCartOpen && (
//         <>
//           <div
//             className={`fixed inset-0 bg-black z-40 transition-opacity duration-300 ${isCartAnimating ? "opacity-50" : "opacity-0"}`}
//             onClick={handleCartClose}
//           />
//           <CartSidebar isOpen={isCartAnimating} onClose={handleCartClose} />
//         </>
//       )}

//       <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

//       {isSearchOpen && (
//         <div className="bg-white border-t border-gray-200">
//           <div className="container mx-auto px-4 py-3">
//             <div className="relative">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
//               <Input
//                 placeholder="Search products..."
//                 className="pl-10 pr-10 py-3 border rounded-md w-full"
//                 autoFocus
//               />
//               <button
//                 onClick={() => setIsSearchOpen(false)}
//                 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
//               >
//                 <X className="h-5 w-5" />
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//     </>
//   );
// }

"use client";

import type React from "react";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, ShoppingCart, Heart, User, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { CartSidebar } from "./CartSidebar";
import { AuthModal } from "./AuthModal";
import { useSession } from "next-auth/react";
import Logo from "@/public/logo-white.png";
import Image from "next/image";

interface SearchResult {
  id: string;
  title: string;
  slug: string;
  handle: string;
  description: string;
  image: string | null;
  price: number;
  compareAtPrice: number | null;
  category: { name: string; slug: string } | null;
  brand: { name: string; slug: string } | null;
  productType: string;
  vendor: string;
  tags: string[];
  isHotDeal: boolean;
}

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCartAnimating, setIsCartAnimating] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const ignoreClickRef = useRef(false);

  const { state: cartState } = useCart();
  const { state: wishlistState } = useWishlist();
  const { data: session } = useSession();

  const [categories, setCategories] = useState([]);
  const [electronicsDropdown, setElectronicsDropdown] = useState([]);
  const [appliancesDropdown, setAppliancesDropdown] = useState([]);
  const [itProductsDropdown, setItProductsDropdown] = useState([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout>();

  // Fetch all categories for "All Products"
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch("/api/admin/categories");
        const data = await res.json();
        setCategories(data.AllCategories || []);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    }
    fetchCategories();
  }, []);

  // Fetch subcategories by slug
  const fetchSubcategories = async (slug: string, setter: Function) => {
    try {
      const res = await fetch(`/api/categories/${slug}`);
      const data = await res.json();
      // console.log(`Subcategories for ${slug}:`, data);
      if (data.subcategories) {
        setter(
          data.subcategories.map((sub: any) => ({
            label: sub.name,
            href: `/${slug}/${sub.slug}`,
          }))
        );
      }
    } catch (err) {
      console.error(`Error fetching subcategories for ${slug}:`, err);
    }
  };

  useEffect(() => {
    fetchSubcategories("electronics", setElectronicsDropdown);
    fetchSubcategories("appliances", setAppliancesDropdown);
    fetchSubcategories("it-products", setItProductsDropdown);
  }, []);

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(query.trim())}&limit=8`
      );
      const data = await response.json();

      if (response.ok) {
        setSearchResults(data.products || []);
        setShowSearchResults(true);
      } else {
        console.error("Search error:", data.error);
        setSearchResults([]);
        setShowSearchResults(false);
      }
    } catch (error) {
      console.error("Search request failed:", error);
      setSearchResults([]);
      setShowSearchResults(false);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Debounce search by 300ms
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(query);
    }, 300);
  };

  const handleSearchResultClick = () => {
    setIsSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
    setShowSearchResults(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to search results page
      window.location.href = `/search?q=${encodeURIComponent(
        searchQuery.trim()
      )}`;
    }
  };

  const menuItems = [
    { label: "Home", href: "/", dropdown: [] },
    {
      label: "Electronics",
      href: "/electronics",
      dropdown: electronicsDropdown,
    },
    { label: "Appliances", href: "/appliances", dropdown: appliancesDropdown },
    {
      label: "IT Products",
      href: "/it-products",
      dropdown: itProductsDropdown,
    },
    {
      label: "All Products",
      href: "/products",
      dropdown: categories.map((cat: any) => ({
        label: cat.name,
        href: `/${cat.slug}`,
      })),
    },
    { label: "Services", href: "/service", dropdown: [] },
  ];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ignoreClickRef.current) {
        ignoreClickRef.current = false;
        return;
      }
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        !(e.target as HTMLElement).closest("#menu-toggle-btn")
      ) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleMenu = () => {
    ignoreClickRef.current = true;
    setIsMenuOpen((prev) => !prev);
  };

  const handleCartClick = () => {
    if (!isCartOpen) {
      setIsCartAnimating(true);
      setIsCartOpen(true);
    }
  };

  const handleCartClose = () => {
    setIsCartAnimating(false);
    setTimeout(() => setIsCartOpen(false), 300);
  };

  useEffect(() => {
    document.body.style.overflow = isCartOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isCartOpen]);

  return (
    <>
      <header className="bg-[#0042ad] text-white sticky top-0 z-40">
        <div className="bg-white w-full py-3 px-10 hidden md:block">
          <div className="container mx-auto px-6 hidden md:block">
            <div className="flex items-center justify-between text-sm text-black">
              <div className="">
                <span className="font-medium">
                  Get products delivered in minutes!
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                id="menu-toggle-btn"
                className="md:hidden text-white hover:bg-blue-600"
                onClick={toggleMenu}
              >
                {isMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>

              <Link href="/" className="flex items-center space-x-2">
                <div className="relative h-20 w-32">
                  <Image
                    src={Logo || "/placeholder.svg"}
                    alt="Variety Logo"
                    fill
                    className="object-contain"
                  />
                </div>
              </Link>
            </div>

            {/* Dropdown Menu */}
            <nav className="hidden md:flex items-center space-x-8">
              {menuItems.map((item) => (
                <div key={item.label} className="relative group">
                  {/* Menu Label */}
                  <Link
                    href={item.href}
                    className="hover:text-[#2874f0] font-medium flex items-center transition-colors"
                  >
                    {item.label}
                    {item.dropdown.length > 0 && (
                      <span className="ml-1 text-sm">▾</span>
                    )}
                  </Link>

                  {/* Dropdown */}
                  {item.dropdown.length > 0 && (
                    <div
                      className="fixed left-1/2 top-[132px] transform -translate-x-1/2
      w-screen max-w-5xl bg-white shadow-lg rounded-lg z-50
      opacity-0 invisible group-hover:opacity-100 group-hover:visible
      transition-all duration-300 ease-in-out border border-gray-100"
                      style={{
                        maxWidth: "min(95vw, 1200px)",
                      }}
                    >
                      {/* Dropdown container */}
                      <div className="w-full px-4 py-4 flex flex-wrap">
                        {item.dropdown.map((drop) => (
                          <Link
                            key={drop.label}
                            href={drop.href}
                            className="w-1/5 min-w-[160px] px-2 py-2 
                     text-md font-light text-black 
                     rounded-md hover:text-[#2874f0] 
                     transition-colors duration-200"
                          >
                            {drop.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </nav>

            <div className="flex items-center space-x-4">
              {/* Search */}
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-blue-600"
                onClick={() => setIsSearchOpen(true)}
              >
                <Search className="h-5 w-5" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleCartClick}
                className="relative text-white hover:bg-blue-600 hover:scale-105 transition-all duration-200"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartState.itemCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs min-w-[20px] h-5 flex items-center justify-center rounded-full">
                    {cartState.itemCount}
                  </Badge>
                )}
              </Button>

              {/* Wishlist */}
              <Link href="/wishlist" className="hidden md:block">
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative text-white hover:bg-blue-600"
                >
                  <Heart className="h-5 w-5" />
                  {wishlistState.itemCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs min-w-[20px] h-5 flex items-center justify-center rounded-full">
                      {wishlistState.itemCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              {session ? (
                <Link href="/account">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-blue-600"
                  >
                    <User className="h-5 w-5" />
                  </Button>
                </Link>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-blue-600"
                  onClick={() => setIsAuthOpen(true)}
                >
                  <User className="h-5 w-5" />
                </Button>
              )}
            </div>
          </div>

          {isMenuOpen && (
            <div
              ref={menuRef}
              className="md:hidden py-4 border-t border-blue-600 animate-in slide-in-from-top-2"
            >
              <div className="flex flex-col space-y-4">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search products..."
                    className="pl-10 bg-white text-black border-0"
                    value={searchQuery}
                    onChange={handleSearchChange}
                  />
                </form>

                <Link href="/" onClick={() => setIsMenuOpen(false)}>
                  Home
                </Link>
                <Link href="/electronics" onClick={() => setIsMenuOpen(false)}>
                  Electronics
                </Link>
                <Link href="/appliances" onClick={() => setIsMenuOpen(false)}>
                  Appliances
                </Link>
                <Link href="/it-products" onClick={() => setIsMenuOpen(false)}>
                  IT Products
                </Link>
                <Link href="/products" onClick={() => setIsMenuOpen(false)}>
                  All Products
                </Link>
                <Link href="/service" onClick={() => setIsMenuOpen(false)}>
                  Services
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {isCartOpen && (
        <>
          <div
            className={`fixed inset-0 bg-black z-40 transition-opacity duration-300 ${
              isCartAnimating ? "opacity-50" : "opacity-0"
            }`}
            onClick={handleCartClose}
          />
          <CartSidebar isOpen={isCartAnimating} onClose={handleCartClose} />
        </>
      )}

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      {isSearchOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-20">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl mx-4 max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  placeholder="Search products by name or slug..."
                  className="pl-10 pr-10 py-3 border rounded-md w-full text-lg"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
                >
                  <X className="h-5 w-5" />
                </button>
              </form>
            </div>

            {/* Search Results */}
            <div className="max-h-96 overflow-y-auto">
              {isSearching && (
                <div className="p-4 text-center text-gray-500">
                  Searching...
                </div>
              )}

              {showSearchResults && !isSearching && (
                <>
                  {searchResults.length > 0 ? (
                    <div className="divide-y">
                      {searchResults.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={handleSearchResultClick}
                          className="flex items-center p-4 hover:bg-gray-50 transition-colors"
                        >
                          {product.image && (
                            <div className="w-12 h-12 bg-gray-200 rounded-md mr-3 flex-shrink-0">
                              <Image
                                src={product.image || "/placeholder.svg"}
                                alt={product.title}
                                width={48}
                                height={48}
                                className="w-full h-full object-cover rounded-md"
                              />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-gray-900 truncate">
                              {product.title}
                            </h3>
                            <p className="text-sm text-gray-500 truncate">
                              {product.description}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-sm font-medium text-blue-600">
                                ${product.price}
                              </span>
                              {product.compareAtPrice && (
                                <span className="text-sm text-gray-400 line-through">
                                  ${product.compareAtPrice}
                                </span>
                              )}
                              {product.isHotDeal && (
                                <Badge className="bg-red-500 text-white text-xs">
                                  Hot Deal
                                </Badge>
                              )}
                            </div>
                          </div>
                        </Link>
                      ))}

                      {searchQuery.trim() && (
                        <div className="p-4 border-t bg-gray-50">
                          <Link
                            href={`/search?q=${encodeURIComponent(
                              searchQuery.trim()
                            )}`}
                            onClick={handleSearchResultClick}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                          >
                            View all results for "{searchQuery}"
                          </Link>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-gray-500">
                      No products found for "{searchQuery}"
                    </div>
                  )}
                </>
              )}

              {!showSearchResults &&
                !isSearching &&
                searchQuery.trim() === "" && (
                  <div className="p-4 text-center text-gray-500">
                    Start typing to search products...
                  </div>
                )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
