import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CakeSlice,
  Camera,
  Car,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Flower2,
  Gift,
  Heart,
  HeartHandshake,
  KeyRound,
  Loader2,
  MapPin,
  Menu,
  Mic2,
  Music,
  Package,
  PartyPopper,
  ScrollText,
  Search,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import heroWeddingImg from '../../assets/images/dir_hero_wedding_1796409657244.jpg';
import bannerCelebrationImg from '../../assets/images/dir_banner_celebration_1796409657068.jpg';
import catVenueCateringImg from '../../assets/images/dir_cat_venue_catering_1796409657559.jpg';
import catPhotoMusicImg from '../../assets/images/dir_cat_photo_music_1796409658052.jpg';
import catFloralDecorImg from '../../assets/images/dir_cat_floral_decor_1796409657934.jpg';
import catBridalCakeImg from '../../assets/images/dir_cat_bridal_cake_1796409658961.jpg';
import { directoryApi } from '../api/directoryApi';
import { formatPackagePrice } from '../components/NeumorphicUI';
import { PublicProviderDetailModal } from '../components/PublicProviderDetailModal';
import type {
  DirectoryCategory,
  DirectoryCity,
  PaginationInfo,
  ProviderProfile,
  PublicProviderSummary,
} from '../types';

type CategoryVisual = {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badgeBg: string;
  coverImg: string;
};

const CATEGORY_VISUALS: Array<{ match: RegExp; visual: CategoryVisual }> = [
  {
    match: /locaci|local|finca|salon/i,
    visual: { icon: Building2, badgeBg: '#A492B2', coverImg: catVenueCateringImg },
  },
  {
    match: /banquet|catering|bebida|bar/i,
    visual: { icon: Utensils, badgeBg: '#BA8F88', coverImg: catVenueCateringImg },
  },
  {
    match: /foto|video/i,
    visual: { icon: Camera, badgeBg: '#C4A18B', coverImg: catPhotoMusicImg },
  },
  {
    match: /music|ilumin|orquesta|dj|sonido/i,
    visual: { icon: Music, badgeBg: '#9B8AA8', coverImg: catPhotoMusicImg },
  },
  {
    match: /hora loca|show|animacion/i,
    visual: { icon: PartyPopper, badgeBg: '#C78F8C', coverImg: bannerCelebrationImg },
  },
  {
    match: /flor|ramo/i,
    visual: { icon: Flower2, badgeBg: '#8C9A84', coverImg: catFloralDecorImg },
  },
  {
    match: /decor|mobiliario|ambient/i,
    visual: { icon: Sparkles, badgeBg: '#98A491', coverImg: catFloralDecorImg },
  },
  {
    match: /planner|coordin/i,
    visual: { icon: ClipboardCheck, badgeBg: '#B28D97', coverImg: catVenueCateringImg },
  },
  {
    match: /vestuario|novia|novio|maquillaje|peinado|belleza/i,
    visual: { icon: HeartHandshake, badgeBg: '#CA9A95', coverImg: catBridalCakeImg },
  },
  {
    match: /pastel|torta|dulce|mesa/i,
    visual: { icon: CakeSlice, badgeBg: '#C9A890', coverImg: catBridalCakeImg },
  },
  {
    match: /papeler|invitac|recuerdo/i,
    visual: { icon: ScrollText, badgeBg: '#9E93A6', coverImg: catFloralDecorImg },
  },
  {
    match: /transport|movilidad|auto/i,
    visual: { icon: Car, badgeBg: '#8E9988', coverImg: heroWeddingImg },
  },
  {
    match: /maestro|ceremonia|oficiante/i,
    visual: { icon: Mic2, badgeBg: '#A99692', coverImg: heroWeddingImg },
  },
  {
    match: /regalo|lista/i,
    visual: { icon: Gift, badgeBg: '#BF9689', coverImg: catBridalCakeImg },
  },
];

const FALLBACK_COVERS = [
  catVenueCateringImg,
  catPhotoMusicImg,
  catFloralDecorImg,
  catBridalCakeImg,
];

const ROMANTIC_PALETTE = [
  '#BA8F88',
  '#A492B2',
  '#8C9A84',
  '#C4A18B',
  '#B28D97',
  '#98A491',
  '#C9A890',
  '#9E93A6',
];

function getCategoryVisual(categoryId: string, categoryName: string, index = 0): CategoryVisual {
  const haystack = `${categoryId} ${categoryName}`;
  const found = CATEGORY_VISUALS.find((entry) => entry.match.test(haystack));
  if (found) return found.visual;
  return {
    icon: Package,
    badgeBg: ROMANTIC_PALETTE[index % ROMANTIC_PALETTE.length],
    coverImg: FALLBACK_COVERS[index % FALLBACK_COVERS.length],
  };
}

function RomanticDivider() {
  return (
    <div className="flex items-center justify-center gap-3 mt-2.5" aria-hidden="true">
      <span className="w-10 h-px bg-[#D7BEB6]" />
      <Heart className="w-3 h-3 text-[#BA8F88] fill-[#BA8F88]/30" strokeWidth={1.6} />
      <span className="w-10 h-px bg-[#D7BEB6]" />
    </div>
  );
}

function ProviderCardImage({
  logoUrl,
  fallbackCover,
  alt,
}: {
  logoUrl: string;
  fallbackCover: string;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = !failed && logoUrl ? logoUrl : fallbackCover;

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
    />
  );
}

export function PublicDirectoryPage({ navigate }: { navigate: (path: string) => void }) {
  const [categories, setCategories] = useState<DirectoryCategory[]>([]);
  const [cities, setCities] = useState<DirectoryCity[]>([]);
  const [providers, setProviders] = useState<PublicProviderSummary[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [totalActive, setTotalActive] = useState(0);
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState('');
  const [coverageCityFilter, setCoverageCityFilter] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [bannerKeyword, setBannerKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedProvider, setSelectedProvider] = useState<ProviderProfile | null>(null);
  const [selectedCover, setSelectedCover] = useState<string>(catVenueCateringImg);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    directoryApi
      .getPublicCatalogs()
      .then((res) => {
        setCategories(res.categories);
        setCities(res.cities);
      })
      .catch(() => {});
  }, []);

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await directoryApi.getPublicDirectory({
        categoryId: categoryFilter || undefined,
        coverageCityId: coverageCityFilter || undefined,
        search: searchFilter.trim() || undefined,
        sortBy: 'business_name',
        sortDir: 'ASC',
        page,
        limit: 12,
      });
      setProviders(res.providers);
      setCategoryCounts(res.categoryCounts || {});
      setTotalActive(res.totalActive || 0);
      setPagination(res.pagination);
    } catch (err: any) {
      setError(err?.message || 'No se pudo cargar el directorio de proveedores.');
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, coverageCityFilter, searchFilter, page]);

  useEffect(() => {
    void loadDirectory();
  }, [loadDirectory]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openDetail = async (providerSummary: PublicProviderSummary) => {
    const visual = getCategoryVisual(providerSummary.categoryId, providerSummary.categoryName);
    setSelectedCover(visual.coverImg);
    setLoadingDetail(true);
    try {
      const res = await directoryApi.getPublicProviderDetail(providerSummary.id);
      setSelectedProvider(res.provider);
    } catch (err: any) {
      setError(err?.message || 'No se pudo cargar la ficha del proveedor.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const resetFilters = () => {
    setCategoryFilter('');
    setCoverageCityFilter('');
    setSearchFilter('');
    setBannerKeyword('');
    setPage(1);
  };

  const handleSelectCategory = (catId: string, scroll = true) => {
    setCategoryFilter((prev) => (prev === catId ? '' : catId));
    setPage(1);
    if (scroll) {
      scrollToSection('directorio-explorar');
    }
  };

  const handleSelectCityByName = (cityName: string) => {
    const found = cities.find((c) => c.name.toLowerCase() === cityName.toLowerCase());
    if (found) {
      setCoverageCityFilter(found.id);
      setPage(1);
      scrollToSection('directorio-explorar');
    }
  };

  const visiblePopularCategories = useMemo(() => {
    return showAllCategories ? categories : categories.slice(0, 12);
  }, [categories, showAllCategories]);

  const hasActiveFilters = Boolean(
    categoryFilter || coverageCityFilter || searchFilter.trim()
  );

  const popularFooterCities = ['Lima', 'Arequipa', 'Cusco', 'Trujillo', 'Piura'];

  return (
    <div
      id="inicio-directorio"
      className="min-h-screen bg-[#FDF8F5] text-[#443836] flex flex-col"
      style={{ fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* Top Navigation Bar (preserving original casanovia.svg logo & 3-zone structure) */}
      <header className="sticky top-0 z-30 bg-[#FFFDFB]/95 backdrop-blur-sm border-b border-[#EADBD5] shadow-[0_2px_12px_rgba(120,88,82,0.05)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-6">
          {/* Zone 1: Official CASANOVIA SVG Logo */}
          <button
            type="button"
            onClick={() => scrollToSection('inicio-directorio')}
            className="flex items-center shrink-0 cursor-pointer py-1"
            aria-label="CASANOVIA Inicio"
          >
            <img
              src="/casanovia.svg"
              alt="Casanovia"
              className="h-5 sm:h-6 w-auto object-contain"
            />
          </button>

          {/* Zone 2: Nav links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-[0.16em] text-[#5C4F4C]">
            <button
              type="button"
              onClick={() => scrollToSection('inicio-directorio')}
              className="text-[#5C4F4C] hover:text-[#9E6C65] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('rubros-populares')}
              className="text-[#5C4F4C] hover:text-[#9E6C65] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Rubros
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('directorio-explorar')}
              className="text-[#5C4F4C] hover:text-[#9E6C65] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Directorio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('como-funciona')}
              className="text-[#5C4F4C] hover:text-[#9E6C65] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cómo funciona
            </button>
            <button
              type="button"
              onClick={() => navigate('/panel')}
              className="text-[#5C4F4C] hover:text-[#9E6C65] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Panel
            </button>
          </nav>

          {/* Zone 3: Primary CTA */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/panel')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white text-xs font-semibold tracking-wide shadow-[0_4px_12px_rgba(158,108,101,0.28)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Soy proveedor
            </button>
            <button
              type="button"
              onClick={() => navigate('/panel')}
              aria-label="Acceso al panel"
              title="Acceso al panel"
              className="sm:hidden w-9 h-9 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white flex items-center justify-center cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Abrir menú"
              className="md:hidden w-9 h-9 rounded-full border border-[#E5D5CE] bg-[#FDF8F5] flex items-center justify-center text-[#443836] hover:bg-[#F4E6E2] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#EADBD5] bg-[#FFFDFB] px-3 py-3 space-y-1 shadow-md">
            <button
              type="button"
              onClick={() => scrollToSection('inicio-directorio')}
              className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#443836] hover:bg-[#F5EAE6]"
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('rubros-populares')}
              className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#443836] hover:bg-[#F5EAE6]"
            >
              Rubros
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('directorio-explorar')}
              className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#443836] hover:bg-[#F5EAE6]"
            >
              Directorio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('como-funciona')}
              className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#443836] hover:bg-[#F5EAE6]"
            >
              Cómo funciona
            </button>
            <button
              type="button"
              onClick={() => navigate('/panel')}
              className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#443836] hover:bg-[#F5EAE6]"
            >
              Panel
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Banner + Search Pill */}
        <section className="relative min-h-[290px] sm:min-h-[430px] flex items-center justify-center px-3 sm:px-4 pt-7 sm:pt-12 pb-12 sm:pb-20 overflow-hidden bg-[#F4E6E2]">
          <img
            src={heroWeddingImg}
            alt="Celebración de boda en jardín del Perú"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, rgba(253, 248, 245, 0.9) 0%, rgba(246, 232, 227, 0.76) 52%, rgba(235, 224, 236, 0.76) 100%)',
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-3xl w-full mx-auto text-center space-y-4 sm:space-y-6">
            <div className="space-y-1.5 sm:space-y-3">
              <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6E5B57]">
                Directorio abierto · Perú
              </p>
              <h1
                className="text-3xl sm:text-5xl md:text-[54px] font-semibold text-[#3A2E2C] tracking-[0.03em] leading-tight"
                style={{
                  fontFamily: "'Cormorant Garamond', 'Playfair Display', serif",
                  textWrap: 'balance',
                }}
              >
                Descubre Proveedores en tu Ciudad
              </h1>
              <RomanticDivider />
              <p className="text-xs sm:text-base text-[#524542] max-w-xl mx-auto leading-relaxed">
                Especialistas curados para bodas y eventos en las 26 capitales regionales del Perú.
              </p>
            </div>

            {/* White-Ivory Pill Search Box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                scrollToSection('directorio-explorar');
              }}
              className="bg-[#FFFDFB]/95 border border-[#E7D6CF] rounded-2xl sm:rounded-full shadow-[0_12px_30px_rgba(116,84,78,0.14)] p-1.5 sm:p-2 max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-0"
            >
              <div className="flex items-center gap-1.5 px-2.5 sm:pl-4 sm:pr-3 sm:w-52 shrink-0 border-b sm:border-b-0 border-[#EFE2DC] pb-1 sm:pb-0">
                <MapPin className="w-4 h-4 text-[#9E6C65] shrink-0" strokeWidth={1.7} />
                <select
                  value={coverageCityFilter}
                  onChange={(e) => {
                    setCoverageCityFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Seleccionar ciudad de cobertura"
                  className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#3A2E2C] focus:outline-none py-1.5 sm:py-2 cursor-pointer"
                >
                  <option value="">Todo el Perú</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="hidden sm:block w-px h-7 bg-[#E8D8D2] shrink-0" aria-hidden="true" />

              <div className="flex-1 flex items-center gap-1.5 pl-2.5 pr-1 sm:px-3">
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => {
                    setSearchFilter(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Rubro o nombre del proveedor..."
                  className="flex-1 bg-transparent text-xs sm:text-sm text-[#3A2E2C] placeholder:text-[#8B7B77] focus:outline-none py-1.5 sm:py-2 min-w-0"
                />
                {searchFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchFilter('');
                      setPage(1);
                    }}
                    aria-label="Limpiar búsqueda"
                    className="w-6 h-6 rounded-full text-[#7E6F6B] hover:bg-[#F3E4DF] hover:text-[#3A2E2C] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Buscar proveedores"
                  title="Buscar"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer shadow-xs"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Organic curved silk wave transition */}
          <svg
            viewBox="0 0 1440 70"
            preserveAspectRatio="none"
            className="absolute bottom-0 inset-x-0 w-full h-7 sm:h-14 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M0,32 C320,76 680,4 1040,42 C1220,60 1340,46 1440,26 L1440,70 L0,70 Z"
              fill="#F3EEF4"
            />
          </svg>
        </section>

        {/* Section 1: Rubros más populares */}
        <section
          id="rubros-populares"
          className="relative py-7 sm:py-14 px-3 sm:px-6 border-b border-[#EBDCD6]/70"
          style={{
            backgroundColor: '#F3EEF4',
            backgroundImage:
              'radial-gradient(circle at 12% 25%, rgba(220, 206, 232, 0.55), transparent 45%), radial-gradient(circle at 88% 75%, rgba(240, 214, 208, 0.52), transparent 48%)',
          }}
        >
          <div className="max-w-6xl mx-auto space-y-5 sm:space-y-8">
            <div className="text-center">
              <h2
                className="text-2xl sm:text-4xl font-semibold text-[#3A2E2C] tracking-[0.02em]"
                style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
              >
                Rubros más populares
              </h2>
              <RomanticDivider />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3.5">
              {visiblePopularCategories.map((cat, idx) => {
                const visual = getCategoryVisual(cat.id, cat.name, idx);
                const Icon = visual.icon;
                const count = categoryCounts[cat.id] ?? cat.providers_count ?? 0;
                const active = categoryFilter === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id, true)}
                    className={`group rounded-xl bg-[#FFFDFB]/95 px-2.5 sm:px-4 py-2 sm:py-3 flex items-center justify-between gap-1.5 sm:gap-3 border transition-all duration-200 text-left cursor-pointer ${
                      active
                        ? 'border-[#9E6C65] ring-1 ring-[#9E6C65]/35 shadow-[0_4px_14px_rgba(158,108,101,0.16)]'
                        : 'border-[#E8D9D3] shadow-[0_2px_8px_rgba(128,92,86,0.05)] hover:shadow-[0_8px_18px_rgba(128,92,86,0.1)] hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <span
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white shrink-0 shadow-xs"
                        style={{ backgroundColor: visual.badgeBg }}
                      >
                        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.6} />
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-[#443836] group-hover:text-[#9E6C65] truncate transition-colors">
                        {cat.name}
                      </span>
                    </div>
                    <span className="text-[11px] sm:text-xs font-medium text-[#7A6B67] tabular-nums shrink-0">
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            {(categories.length > 12 || hasActiveFilters) && (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                {categories.length > 12 && (
                  <button
                    type="button"
                    onClick={() => setShowAllCategories((prev) => !prev)}
                    className="inline-flex items-center justify-center px-5 sm:px-8 py-2 sm:py-2.5 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white text-xs sm:text-sm font-semibold tracking-wide shadow-[0_4px_14px_rgba(158,108,101,0.28)] transition-colors cursor-pointer"
                  >
                    {showAllCategories
                      ? 'Mostrar menos'
                      : `Ver todos los rubros (${categories.length})`}
                  </button>
                )}
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center justify-center px-4 sm:px-6 py-2 sm:py-2.5 rounded-full border border-[#D7C2BC] bg-[#FFFDFB] hover:bg-[#F3E4DF] text-[#443836] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Ver todos ({totalActive})
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Section 2: Directorio de Proveedores (2 columns on mobile, 4 on desktop) */}
        <section id="directorio-explorar" className="py-7 sm:py-12 px-3 sm:px-6 bg-[#FDF8F5]">
          <div className="max-w-6xl mx-auto space-y-5 sm:space-y-8">

            {/* Error State */}
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            {/* Loading / Empty / Cards Grid */}
            {loading ? (
              <div className="bg-[#FFFDFB] rounded-xl border border-[#E8D9D3] py-16 text-center">
                <Loader2 className="w-7 h-7 animate-spin mx-auto text-[#9E6C65]" />
                <p className="text-xs font-semibold text-[#6E5E5B] mt-3 uppercase tracking-[0.18em]">
                  Cargando proveedores...
                </p>
              </div>
            ) : providers.length === 0 ? (
              <div className="bg-[#FFFDFB] rounded-xl border border-[#E8D9D3] p-8 sm:p-12 text-center space-y-3">
                <p className="text-xs sm:text-sm font-semibold text-[#443836]">
                  No encontramos proveedores con los filtros aplicados.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Ver todos los proveedores
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
                {providers.map((p, idx) => {
                  const visual = getCategoryVisual(p.categoryId, p.categoryName, idx);
                  const CatIcon = visual.icon;

                  return (
                    <article
                      key={p.id}
                      onClick={() => openDetail(p)}
                      className="group bg-[#FFFDFB] rounded-xl border border-[#E8D9D3] shadow-[0_3px_12px_rgba(128,92,86,0.06)] hover:shadow-[0_12px_26px_rgba(128,92,86,0.12)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col text-center cursor-pointer"
                    >
                      {/* Top Cover Photo */}
                      <div className="h-24 sm:h-40 w-full relative overflow-hidden bg-[#F4E8E3]">
                        <ProviderCardImage
                          logoUrl={p.logoUrl}
                          fallbackCover={visual.coverImg}
                          alt={p.businessName}
                        />
                        <div
                          className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#3D3130]/25 to-transparent"
                          aria-hidden="true"
                        />
                      </div>

                      {/* Overlapping Circular Dusty-Rose Category Emblem */}
                      <div className="-mt-5 sm:-mt-6 mx-auto relative z-10 w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-[#9E6C65] border-2 sm:border-4 border-[#FFFDFB] flex items-center justify-center text-white shadow-sm">
                        <CatIcon className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.6} />
                      </div>

                      {/* Centered Card Content */}
                      <div className="px-2.5 sm:px-4 pt-1.5 sm:pt-2.5 pb-2.5 sm:pb-5 flex-1 flex flex-col justify-between gap-1.5 sm:gap-3">
                        <div>
                          <h3
                            className="text-[15px] sm:text-lg font-semibold text-[#3A2E2C] group-hover:text-[#9E6C65] transition-colors leading-snug line-clamp-1"
                            style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                          >
                            {p.businessName}
                          </h3>
                          <div className="w-5 sm:w-7 h-px bg-[#D2B4AC] mx-auto my-1 sm:my-2" />
                          <p className="text-[11px] sm:text-xs text-[#5C4F4C] font-medium line-clamp-1">
                            {p.categoryName || 'Servicios para bodas'}
                          </p>
                          <p className="text-[10px] sm:text-xs text-[#7A6B67] mt-0.5 sm:mt-1 line-clamp-1">
                            {p.originCityName || 'Perú'}
                            {p.coverageCities.length > 0
                              ? ` · +${p.coverageCities.length}`
                              : ''}
                          </p>
                        </div>

                        <div className="pt-2 sm:pt-3 border-t border-[#F2E5DF] flex items-center justify-between gap-1.5 text-[11px] sm:text-xs">
                          <span className="font-bold text-[#3A2E2C] tabular-nums truncate">
                            {p.minPrice !== null
                              ? formatPackagePrice(p.minPrice, p.minCurrency)
                              : `${p.packagesCount} paq.`}
                          </span>
                          <span
                            aria-label="Ver ficha"
                            title="Ver ficha"
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F3E4DF] group-hover:bg-[#9E6C65] text-[#7D534D] group-hover:text-white flex items-center justify-center transition-colors shrink-0"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination (compact icon buttons) */}
            {pagination.totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] sm:text-xs font-medium text-[#6E5E5B] tabular-nums">
                  Pág. {pagination.page}/{pagination.totalPages} ({pagination.total})
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      scrollToSection('directorio-explorar');
                    }}
                    aria-label="Página anterior"
                    title="Página anterior"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#E5D5CE] bg-[#FFFDFB] text-[#443836] hover:bg-[#F4E6E2] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                    .filter(
                      (pNum) =>
                        pNum === 1 ||
                        pNum === pagination.totalPages ||
                        Math.abs(pNum - page) <= 1
                    )
                    .map((pNum, index, arr) => {
                      const prev = arr[index - 1];
                      const showEllipsis = prev && pNum - prev > 1;
                      return (
                        <React.Fragment key={pNum}>
                          {showEllipsis && (
                            <span className="px-1 text-xs text-[#7A6B67]">...</span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setPage(pNum);
                              scrollToSection('directorio-explorar');
                            }}
                            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                              pNum === page
                                ? 'bg-[#9E6C65] text-white shadow-xs'
                                : 'border border-[#E5D5CE] bg-[#FFFDFB] text-[#443836] hover:bg-[#F4E6E2]'
                            }`}
                          >
                            {pNum}
                          </button>
                        </React.Fragment>
                      );
                    })}

                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(pagination.totalPages, p + 1));
                      scrollToSection('directorio-explorar');
                    }}
                    aria-label="Página siguiente"
                    title="Página siguiente"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#E5D5CE] bg-[#FFFDFB] text-[#443836] hover:bg-[#F4E6E2] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section 3: Atmospheric Celebration Strip */}
        <section className="relative py-10 sm:py-16 px-3 sm:px-4 overflow-hidden bg-[#2E2322]">
          <img
            src={bannerCelebrationImg}
            alt="Celebración nocturna de boda"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, rgba(42, 31, 30, 0.82) 0%, rgba(56, 41, 40, 0.78) 55%, rgba(40, 31, 35, 0.84) 100%)',
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-2xl mx-auto text-center space-y-3.5 sm:space-y-5">
            <h2
              className="text-2xl sm:text-4xl font-semibold text-[#FFFDFB] leading-snug tracking-wide"
              style={{
                fontFamily: "'Cormorant Garamond', 'Playfair Display', serif",
                textWrap: 'balance',
              }}
            >
              Encuentra al equipo ideal para cada momento de tu boda
            </h2>
            <p className="text-xs sm:text-sm text-[#F5EAE6]">
              Filtra al instante entre {totalActive} proveedores activos en todo el Perú.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchFilter(bannerKeyword);
                setPage(1);
                scrollToSection('directorio-explorar');
              }}
              className="bg-[#FFFDFB] rounded-full p-1 sm:p-1.5 max-w-md mx-auto flex items-center gap-1.5 shadow-[0_14px_34px_rgba(22,14,14,0.34)]"
            >
              <input
                type="text"
                value={bannerKeyword}
                onChange={(e) => setBannerKeyword(e.target.value)}
                placeholder="Ej. Fotografía Cusco, Catering..."
                className="flex-1 bg-transparent pl-4 pr-2 py-1.5 sm:py-2 text-xs sm:text-sm text-[#3A2E2C] placeholder:text-[#7E6F6B] focus:outline-none min-w-0"
              />
              <button
                type="submit"
                aria-label="Buscar en el directorio"
                title="Buscar"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>

        {/* Section 4: How It Works */}
        <section
          id="como-funciona"
          className="py-10 sm:py-16 px-3 sm:px-6 border-t border-[#EBDCD6]"
          style={{
            backgroundColor: '#F3EEF4',
            backgroundImage:
              'radial-gradient(circle at 20% 30%, rgba(220, 206, 232, 0.55), transparent 50%), radial-gradient(circle at 80% 70%, rgba(240, 214, 208, 0.52), transparent 50%)',
          }}
        >
          <div className="max-w-5xl mx-auto space-y-7 sm:space-y-12">
            <div className="text-center">
              <h2
                className="text-2xl sm:text-4xl font-semibold text-[#3A2E2C] tracking-[0.02em]"
                style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
              >
                ¿Cómo funciona?
              </h2>
              <RomanticDivider />
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8 text-center">
              {/* Connecting fine horizontal rule on desktop */}
              <div
                className="hidden md:block absolute top-10 left-[22%] right-[22%] h-px bg-[#D7C2BC]"
                aria-hidden="true"
              />

              <div className="relative space-y-2 sm:space-y-3 px-2 sm:px-3">
                <div className="w-14 h-14 sm:w-20 sm:h-20 mx-auto rounded-full bg-[#F6E9E5] border border-[#E6CFC8] flex items-center justify-center shadow-[0_6px_16px_rgba(128,92,86,0.08)]">
                  <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-[#9E6C65] text-white flex items-center justify-center">
                    <Compass className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.6} />
                  </div>
                </div>
                <h3
                  className="text-lg sm:text-xl font-semibold text-[#3A2E2C]"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                >
                  Elige el rubro y ciudad
                </h3>
                <p className="text-xs sm:text-sm text-[#524441] leading-relaxed">
                  Explora las 17 categorías de eventos y filtra por cualquiera de las 26 capitales regionales del Perú.
                </p>
              </div>

              <div className="relative space-y-2 sm:space-y-3 px-2 sm:px-3">
                <div className="w-14 h-14 sm:w-20 sm:h-20 mx-auto rounded-full bg-[#ECE6F1] border border-[#D8CCE2] flex items-center justify-center shadow-[0_6px_16px_rgba(128,92,86,0.08)]">
                  <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-[#877496] text-white flex items-center justify-center">
                    <Search className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.6} />
                  </div>
                </div>
                <h3
                  className="text-lg sm:text-xl font-semibold text-[#3A2E2C]"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                >
                  Compara paquetes y tarifas
                </h3>
                <p className="text-xs sm:text-sm text-[#524441] leading-relaxed">
                  Revisa qué incluye cada propuesta, servicios adicionales y cobertura sin registros previos.
                </p>
              </div>

              <div className="relative space-y-2 sm:space-y-3 px-2 sm:px-3">
                <div className="w-14 h-14 sm:w-20 sm:h-20 mx-auto rounded-full bg-[#EBF0E8] border border-[#D2DDD0] flex items-center justify-center shadow-[0_6px_16px_rgba(128,92,86,0.08)]">
                  <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-[#6E7D66] text-white flex items-center justify-center">
                    <Award className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.6} />
                  </div>
                </div>
                <h3
                  className="text-lg sm:text-xl font-semibold text-[#3A2E2C]"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                >
                  Contacta directamente
                </h3>
                <p className="text-xs sm:text-sm text-[#524441] leading-relaxed">
                  Accede al teléfono, correo electrónico y redes sociales oficiales del proveedor para coordinar tu evento.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Section 5: High-Contrast Espresso-Plum Footer */}
      <footer className="bg-[#2B2120] text-[#EFE5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-xs sm:text-sm">
          <div className="col-span-2 lg:col-span-1 space-y-2.5">
            <img
              src="/casanovia.svg"
              alt="Casanovia"
              className="h-4 w-auto object-contain brightness-0 invert opacity-95"
            />
            <p className="text-xs text-[#E7DAD5] leading-relaxed">
              Directorio público de proveedores especializados en bodas y celebraciones en todo el Perú.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFFDFB]">
              Enlaces rápidos
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('inicio-directorio')}
                  className="text-[#EFE5E1] hover:text-white transition-colors cursor-pointer text-left"
                >
                  Inicio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('rubros-populares')}
                  className="text-[#EFE5E1] hover:text-white transition-colors cursor-pointer text-left"
                >
                  Rubros populares
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('directorio-explorar')}
                  className="text-[#EFE5E1] hover:text-white transition-colors cursor-pointer text-left"
                >
                  Directorio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/panel')}
                  className="text-[#EFE5E1] hover:text-white transition-colors cursor-pointer text-left"
                >
                  Panel proveedores
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFFDFB]">
              Ciudades
            </h4>
            <ul className="space-y-1.5 text-xs">
              {popularFooterCities.map((cityName) => (
                <li key={cityName}>
                  <button
                    type="button"
                    onClick={() => handleSelectCityByName(cityName)}
                    className="text-[#EFE5E1] hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {cityName}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFFDFB]">
              Portal de empresas
            </h4>
            <p className="text-xs text-[#E7DAD5] leading-relaxed">
              ¿Ya cuentas con invitación de CASANOVIA? Actualiza tus paquetes y cobertura desde tu panel.
            </p>
            <button
              type="button"
              onClick={() => navigate('/panel')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Ingresar</span>
            </button>
          </div>
        </div>

        <div className="bg-[#201817] border-t border-white/10 py-3.5 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5 text-xs text-[#E4D6D1]">
            <span>© 2026 CASANOVIA · Directorio de Proveedores.</span>
            <span>Cobertura en las 26 regiones del Perú.</span>
          </div>
        </div>
      </footer>

      {/* Modal Ficha Comercial */}
      <PublicProviderDetailModal
        provider={selectedProvider}
        loading={loadingDetail}
        fallbackCover={selectedCover}
        onClose={() => setSelectedProvider(null)}
      />
    </div>
  );
}
