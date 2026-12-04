import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Eye,
  KeyRound,
  Loader2,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { directoryApi } from '../api/directoryApi';
import {
  NEU_BTN,
  NEU_BTN_PRIMARY,
  NEU_CANVAS,
  NEU_CARD,
  NEU_CARD_SM,
  NEU_INPUT,
  NEU_INSET,
  formatPackagePrice,
} from '../components/NeumorphicUI';
import { ProviderProfilePreview } from '../components/ProviderProfilePreview';
import type {
  DirectoryCategory,
  DirectoryCity,
  PaginationInfo,
  ProviderProfile,
  PublicProviderSummary,
} from '../types';

export function PublicDirectoryPage({ navigate }: { navigate: (path: string) => void }) {
  const [categories, setCategories] = useState<DirectoryCategory[]>([]);
  const [cities, setCities] = useState<DirectoryCity[]>([]);
  const [providers, setProviders] = useState<PublicProviderSummary[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [totalActive, setTotalActive] = useState(0);
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: 24,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState('');
  const [coverageCityFilter, setCoverageCityFilter] = useState('');
  const [originCityFilter, setOriginCityFilter] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [sortBy, setSortBy] = useState<'business_name' | 'origin_city_name' | 'created_at'>('business_name');
  const [sortDir, setSortDir] = useState<'ASC' | 'DESC'>('ASC');
  const [page, setPage] = useState(1);

  const [selectedProvider, setSelectedProvider] = useState<ProviderProfile | null>(null);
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
        originCityId: originCityFilter || undefined,
        search: searchFilter.trim() || undefined,
        sortBy,
        sortDir,
        page,
        limit: 24,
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
  }, [categoryFilter, coverageCityFilter, originCityFilter, searchFilter, sortBy, sortDir, page]);

  useEffect(() => {
    void loadDirectory();
  }, [loadDirectory]);

  const openDetail = async (id: string) => {
    setLoadingDetail(true);
    try {
      const res = await directoryApi.getPublicProviderDetail(id);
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
    setOriginCityFilter('');
    setSearchFilter('');
    setPage(1);
  };

  return (
    <div className={`${NEU_CANVAS} min-h-screen text-gray-800`}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#EBEBEB]/95 backdrop-blur-sm border-b border-gray-300/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-gray-800" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.22em]">
                CASANOVIA | Directorio de Proveedores
              </div>
              <div className="text-sm font-bold text-gray-900 truncate">
                Explora especialistas para tu boda
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/proveedor/login')}
              className={`${NEU_BTN} text-xs px-3 py-2`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Portal proveedor</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/directorio-proveedores')}
              className={`${NEU_BTN} text-xs px-3 py-2`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Administrar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Hero + Filtros */}
        <section className={`${NEU_CARD} p-6 sm:p-8 space-y-5`}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.22em]">
                Acceso libre · Cobertura nacional Perú
              </p>
              <h1
                className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Directorio de Proveedores CASANOVIA
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Encuentra proveedores verificados por rubro y ciudad de cobertura, consulta sus paquetes y contáctalos directamente.
              </p>
            </div>
            <div className="text-xs font-bold text-gray-600 tabular-nums shrink-0">
              {pagination.total} {pagination.total === 1 ? 'proveedor disponible' : 'proveedores disponibles'}
            </div>
          </div>

          {/* Controles de búsqueda */}
          <div className={`${NEU_INSET} p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3`}>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => {
                  setSearchFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar empresa, servicio o ciudad..."
                className={`${NEU_INPUT} !pl-10 !py-2.5`}
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className={`${NEU_INPUT} !py-2.5`}
              aria-label="Filtrar por rubro"
            >
              <option value="">Todos los rubros ({totalActive})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({categoryCounts[c.id] || 0})
                </option>
              ))}
            </select>

            <select
              value={coverageCityFilter}
              onChange={(e) => {
                setCoverageCityFilter(e.target.value);
                setPage(1);
              }}
              className={`${NEU_INPUT} !py-2.5`}
              aria-label="Filtrar por cobertura"
            >
              <option value="">Todas las ciudades de cobertura</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  Cobertura: {c.name}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <select
                value={originCityFilter}
                onChange={(e) => {
                  setOriginCityFilter(e.target.value);
                  setPage(1);
                }}
                className={`${NEU_INPUT} !py-2.5`}
                aria-label="Filtrar por ciudad de origen"
              >
                <option value="">Origen: Todo Perú</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    Origen: {c.name}
                  </option>
                ))}
              </select>
              {(categoryFilter || coverageCityFilter || originCityFilter || searchFilter) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className={`${NEU_BTN} text-xs px-3 py-2 shrink-0`}
                  title="Limpiar filtros"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>

          {/* Selector rápido por rubro */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('');
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer tabular-nums ${
                categoryFilter === ''
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-[#EBEBEB] text-gray-700 shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] hover:text-gray-900'
              }`}
            >
              Todos ({totalActive})
            </button>
            {categories.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer tabular-nums ${
                    active
                      ? 'bg-gray-900 text-white shadow-sm'
                      : 'bg-[#EBEBEB] text-gray-700 shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] hover:text-gray-900'
                  }`}
                >
                  {cat.name} ({categoryCounts[cat.id] || 0})
                </button>
              );
            })}
          </div>
        </section>

        {/* Barra de orden */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs">
          <span className="font-semibold text-gray-600 tabular-nums">
            Mostrando {providers.length} de {pagination.total} resultados
          </span>
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-500 uppercase tracking-wider">Ordenar:</span>
            <select
              value={`${sortBy}:${sortDir}`}
              onChange={(e) => {
                const [sb, sd] = e.target.value.split(':') as any;
                setSortBy(sb);
                setSortDir(sd);
              }}
              className={`${NEU_INPUT} !w-auto !py-1.5 !px-3 text-xs`}
            >
              <option value="business_name:ASC">Nombre (A-Z)</option>
              <option value="origin_city_name:ASC">Ciudad origen (A-Z)</option>
              <option value="created_at:DESC">Más recientes</option>
            </select>
          </div>
        </div>

        {/* Contenido */}
        {error && (
          <div className={`${NEU_CARD} p-5 text-sm font-semibold text-rose-600`}>
            {error}
          </div>
        )}

        {loading ? (
          <div className={`${NEU_CARD} py-16 text-center`}>
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-700" />
            <p className="text-xs font-semibold text-gray-500 mt-3 uppercase tracking-wider">
              Cargando proveedores...
            </p>
          </div>
        ) : providers.length === 0 ? (
          <div className={`${NEU_CARD} p-10 text-center space-y-3`}>
            <p className="text-sm font-semibold text-gray-700">
              No se encontraron proveedores con los filtros seleccionados.
            </p>
            <button type="button" onClick={resetFilters} className={NEU_BTN}>
              Ver todos los proveedores
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {providers.map((p) => (
              <article
                key={p.id}
                className={`${NEU_CARD_SM} p-5 flex flex-col justify-between gap-4 hover:shadow-[10px_10px_20px_#c8c8c8,-10px_-10px_20px_#ffffff] transition-all duration-300`}
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3.5">
                    <div className="w-14 h-14 rounded-2xl bg-white/70 shadow-[inset_3px_3px_6px_#d8d8d8,inset_-3px_-3px_6px_#ffffff] overflow-hidden flex items-center justify-center shrink-0">
                      {p.logoUrl ? (
                        <img src={p.logoUrl} alt={p.businessName} className="w-full h-full object-cover" />
                      ) : (
                        <Building2 className="w-6 h-6 text-gray-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider truncate">
                        {p.categoryName || 'Servicios para eventos'}
                      </div>
                      <h2
                        className="text-lg font-bold text-gray-900 leading-snug mt-0.5 break-words"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                      >
                        {p.businessName}
                      </h2>
                      {p.originCityName && (
                        <div className="inline-flex items-center gap-1 text-xs text-gray-600 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                          <span>{p.originCityName}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {p.description && (
                    <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                      {p.description}
                    </p>
                  )}

                  {p.coverageCities.length > 0 && (
                    <div className="text-[11px] text-gray-500">
                      <strong className="text-gray-700">Cobertura:</strong>{' '}
                      {p.coverageCities
                        .slice(0, 4)
                        .map((c) => c.name)
                        .join(', ')}
                      {p.coverageCities.length > 4 ? ` +${p.coverageCities.length - 4}` : ''}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-300/60 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      {p.minPrice !== null ? 'Paquetes desde' : 'Tarifario'}
                    </div>
                    <div className="text-sm font-bold text-gray-900 tabular-nums truncate">
                      {formatPackagePrice(p.minPrice, p.minCurrency)}
                    </div>
                    <div className="text-[11px] text-gray-500 tabular-nums">
                      {p.packagesCount} {p.packagesCount === 1 ? 'paquete' : 'paquetes'} · {p.additionalsCount} adic.
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openDetail(p.id)}
                    className={`${NEU_BTN_PRIMARY} text-xs px-3.5 py-2 shrink-0`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Ver ficha</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Paginación */}
        {pagination.totalPages > 1 && (
          <div className={`${NEU_CARD_SM} p-4 flex items-center justify-between`}>
            <span className="text-xs font-semibold text-gray-600 tabular-nums">
              Página {pagination.page} de {pagination.totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className={`${NEU_BTN} !p-2`}
                aria-label="Página anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className={`${NEU_BTN} !p-2`}
                aria-label="Página siguiente"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Modal Ficha Completa */}
      {(selectedProvider || loadingDetail) && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs overflow-y-auto p-4 sm:p-6">
          <div className="max-w-4xl mx-auto my-6">
            <div className={`${NEU_CARD} p-5 sm:p-7 space-y-5`}>
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-gray-300/60">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <Package className="w-4 h-4" />
                  <span>Ficha comercial del proveedor</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProvider(null)}
                  className={`${NEU_BTN} !p-2`}
                  aria-label="Cerrar ficha"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {loadingDetail ? (
                <div className="py-14 text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-700" />
                </div>
              ) : selectedProvider ? (
                <ProviderProfilePreview provider={selectedProvider} />
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
