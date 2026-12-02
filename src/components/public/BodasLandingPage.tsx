import React, { useState, useEffect } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { 
  Users, 
  LayoutGrid, 
  MapPin, 
  Briefcase, 
  Clock, 
  Crown, 
  CheckCircle2, 
  Smartphone, 
  Laptop, 
  Sparkles, 
  ShieldCheck, 
  ChevronRight, 
  QrCode, 
  Heart, 
  ArrowRight,
  ChevronDown,
  Lock,
  Compass,
  Check,
  Calendar,
  DollarSign,
  Share2,
  FileText,
  Mail,
  UserCheck,
  Eye,
  Layers,
  Sparkle,
  Sliders,
  Send,
  HelpCircle,
  Menu,
  X
} from 'lucide-react';

export const BodasLandingPage: React.FC = () => {
  const { setShowAuthModal } = useWedding();
  const [activeDemoTab, setActiveDemoTab] = useState<'invitados' | 'presupuesto' | 'mesas' | 'proveedores' | 'cronograma' | 'invitacion'>('invitados');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedFeature, setExpandedFeature] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'CASANOVIA – El matrimonio que sueñas. La organización que necesitas.';
    window.scrollTo(0, 0);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenAuth = () => {
    setMobileMenuOpen(false);
    setShowAuthModal(true);
  };

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#252321] antialiased selection:bg-[#E9DFD2] selection:text-[#252321] font-['Montserrat',sans-serif]">
      
      {/* =========================================================================
          BARRA DE NAVEGACIÓN SUPERIOR (STICKY)
      ========================================================================= */}
      <header className="sticky top-0 z-50 bg-[#F8F5F0]/95 backdrop-blur-md border-b border-[#E9DFD2]/80 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo CASANOVIA */}
          <a 
            href="/bodas" 
            className="flex items-center gap-3 group focus:outline-none"
            aria-label="Casanovia Bodas Inicio"
          >
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center border border-[#E9DFD2] shadow-sm">
              <img src="/n.svg" alt="Casanovia" className="w-5 h-5 object-contain" />
            </div>
            <img src="/casanovia.svg" alt="Casanovia" className="h-6 w-auto object-contain" />
          </a>

          {/* Navegación Desktop */}
          <nav className="hidden lg:flex items-center space-x-7 text-xs font-medium tracking-wide text-[#765D4B]">
            <button 
              onClick={() => scrollToSection('inicio')} 
              className="hover:text-[#252321] transition-colors py-2 cursor-pointer"
            >
              Inicio
            </button>
            <button 
              onClick={() => scrollToSection('como-funciona')} 
              className="hover:text-[#252321] transition-colors py-2 cursor-pointer"
            >
              Cómo funciona
            </button>
            <button 
              onClick={() => scrollToSection('funcionalidades')} 
              className="hover:text-[#252321] transition-colors py-2 cursor-pointer"
            >
              Funcionalidades
            </button>
            <button 
              onClick={() => scrollToSection('demostracion')} 
              className="hover:text-[#252321] transition-colors py-2 cursor-pointer"
            >
              Demostración
            </button>
            <button 
              onClick={() => scrollToSection('organizacion-compartida')} 
              className="hover:text-[#252321] transition-colors py-2 cursor-pointer"
            >
              En pareja
            </button>
            <button 
              onClick={() => scrollToSection('faq')} 
              className="hover:text-[#252321] transition-colors py-2 cursor-pointer"
            >
              Preguntas
            </button>
          </nav>

          {/* Botones de Acción Desktop */}
          <div className="hidden sm:flex items-center space-x-3.5">
            <button
              onClick={handleOpenAuth}
              className="px-4 py-2 text-xs font-semibold tracking-wider uppercase text-[#765D4B] hover:text-[#252321] transition-colors cursor-pointer"
            >
              Ingresar
            </button>
            <button
              onClick={handleOpenAuth}
              className="px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#252321] text-white hover:bg-[#765D4B] transition-all shadow-sm active:scale-98 cursor-pointer"
            >
              Comenzar
            </button>
          </div>

          {/* Botón Menú Mobile */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-[#252321] hover:text-[#765D4B] focus:outline-none"
            aria-label="Menú de navegación"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Menú Desplegable Mobile */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#F8F5F0] border-b border-[#E9DFD2] px-6 py-5 space-y-4 animate-fadeIn">
            <button 
              onClick={() => scrollToSection('inicio')} 
              className="block w-full text-left py-2 text-sm font-medium text-[#765D4B]"
            >
              Inicio
            </button>
            <button 
              onClick={() => scrollToSection('como-funciona')} 
              className="block w-full text-left py-2 text-sm font-medium text-[#765D4B]"
            >
              Cómo funciona
            </button>
            <button 
              onClick={() => scrollToSection('funcionalidades')} 
              className="block w-full text-left py-2 text-sm font-medium text-[#765D4B]"
            >
              Funcionalidades
            </button>
            <button 
              onClick={() => scrollToSection('demostracion')} 
              className="block w-full text-left py-2 text-sm font-medium text-[#765D4B]"
            >
              Demostración
            </button>
            <button 
              onClick={() => scrollToSection('organizacion-compartida')} 
              className="block w-full text-left py-2 text-sm font-medium text-[#765D4B]"
            >
              En pareja
            </button>
            <button 
              onClick={() => scrollToSection('faq')} 
              className="block w-full text-left py-2 text-sm font-medium text-[#765D4B]"
            >
              Preguntas Frecuentes
            </button>
            <div className="pt-3 border-t border-[#E9DFD2] flex flex-col gap-2.5">
              <button
                onClick={handleOpenAuth}
                className="w-full py-2.5 text-center text-xs font-semibold tracking-wider uppercase text-[#765D4B] border border-[#D8C7B5] rounded-full"
              >
                Ingresar a mi cuenta
              </button>
              <button
                onClick={handleOpenAuth}
                className="w-full py-3 text-center text-xs font-semibold tracking-wider uppercase bg-[#252321] text-white rounded-full"
              >
                Comenzar a organizar
              </button>
            </div>
          </div>
        )}
      </header>


      {/* =========================================================================
          SECCIÓN 1. HERO / PORTADA
      ========================================================================= */}
      <section id="inicio" className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Texto y Llamadas a la Acción */}
            <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
              
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E9DFD2]/60 border border-[#D8C7B5]/60 text-[11px] font-semibold tracking-widest uppercase text-[#765D4B]">
                <Sparkles className="w-3.5 h-3.5 text-[#765D4B]" />
                <span>Ecosistema Digital de Matrimonios</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-normal tracking-tight text-[#252321] leading-[1.15]">
                EL MATRIMONIO QUE SUEÑAS.<br />
                <span className="italic font-light text-[#765D4B]">LA ORGANIZACIÓN QUE NECESITAS.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#765D4B] max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
                Organiza, administra y coordina cada detalle de tu matrimonio junto a tu pareja. 
                Todo tu matrimonio, en un solo lugar.
              </p>

              {/* Botones de Conversión */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 sm:gap-4">
                <button
                  onClick={handleOpenAuth}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#252321] text-white hover:bg-[#765D4B] transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <span>Comenzar a organizar mi matrimonio</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => scrollToSection('como-funciona')}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-full text-xs font-semibold tracking-wider uppercase text-[#765D4B] bg-white border border-[#D8C7B5] hover:bg-[#E9DFD2]/40 transition-colors cursor-pointer"
                >
                  Descubrir cómo funciona
                </button>
              </div>

              {/* Sellos de Calidad y Confianza */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-[#765D4B]/90 font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#765D4B]" />
                  <span>Sin software que instalar</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#765D4B]" />
                  <span>Acceso compartido pareja</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#765D4B]" />
                  <span>Celular y computadora</span>
                </div>
              </div>

            </div>

            {/* Representación Visual: Dispositivos y Elegancia Editorial */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                
                {/* Marco Editorial con Tarjeta Principal */}
                <div className="bg-white rounded-[2rem] p-5 sm:p-7 border border-[#E9DFD2] shadow-[0_20px_50px_rgba(118,93,75,0.08)] relative">
                  
                  {/* Encabezado Mockup con Estilo Casanovia */}
                  <div className="flex items-center justify-between pb-4 border-b border-[#F8F5F0]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#E9DFD2]/60 flex items-center justify-center text-[#765D4B]">
                        <Heart className="w-4 h-4 fill-current" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#252321]">Boda Sofía &amp; Mateo</div>
                        <div className="text-[10px] text-[#A18D7B]">24 de Octubre • Hacienda Los Eucaliptos</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E9DFD2]/50 text-[#765D4B]">
                      Planificando
                    </span>
                  </div>

                  {/* Resumen de Módulos Reales */}
                  <div className="grid grid-cols-2 gap-3 py-4">
                    <div className="p-3.5 rounded-xl bg-[#F8F5F0] border border-[#E9DFD2]/60">
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-[#A18D7B]">Invitados</div>
                      <div className="text-lg font-serif font-bold text-[#252321] mt-0.5">180 / 220</div>
                      <div className="text-[10px] text-[#765D4B] mt-0.5">142 confirmados (82%)</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F8F5F0] border border-[#E9DFD2]/60">
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-[#A18D7B]">Presupuesto</div>
                      <div className="text-lg font-serif font-bold text-[#252321] mt-0.5">S/. 45,000</div>
                      <div className="text-[10px] text-[#765D4B] mt-0.5">Control de pagos al día</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F8F5F0] border border-[#E9DFD2]/60">
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-[#A18D7B]">Mesas Asignadas</div>
                      <div className="text-lg font-serif font-bold text-[#252321] mt-0.5">18 Mesas</div>
                      <div className="text-[10px] text-[#765D4B] mt-0.5">Croquis &amp; Plano listo</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F8F5F0] border border-[#E9DFD2]/60">
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-[#A18D7B]">Invitación Web</div>
                      <div className="text-lg font-serif font-bold text-[#252321] mt-0.5">Activa</div>
                      <div className="text-[10px] text-[#765D4B] mt-0.5">Pases digitales con QR</div>
                    </div>
                  </div>

                  {/* Tarjeta Flotante Smartphone (Representación real de experiencia móvil) */}
                  <div className="p-3.5 rounded-xl bg-[#252321] text-white flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Smartphone className="w-5 h-5 text-[#D8C7B5]" />
                      <div>
                        <div className="text-[11px] font-semibold text-white">Invitación Digital Interactiva</div>
                        <div className="text-[10px] text-[#D8C7B5]">casanovia.pe/boda-sofia-mateo</div>
                      </div>
                    </div>
                    <QrCode className="w-5 h-5 text-[#E9DFD2]" />
                  </div>

                </div>

                {/* Sello Decorativo Exterior */}
                <div className="hidden sm:flex absolute -bottom-5 -left-5 bg-[#E9DFD2] text-[#765D4B] p-3.5 rounded-2xl border border-[#D8C7B5] shadow-sm items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#765D4B]" />
                  <div className="text-left">
                    <div className="text-[11px] font-bold text-[#252321]">Autonomía Total</div>
                    <div className="text-[10px] text-[#765D4B]">Tú y tu pareja toman cada decisión</div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>


      {/* =========================================================================
          SECCIÓN 2. EL PROBLEMA QUE CASANOVIA RESUELVE
      ========================================================================= */}
      <section className="py-20 bg-white border-y border-[#E9DFD2]/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <span className="text-[11px] font-semibold tracking-widest uppercase text-[#765D4B]">
            El desafío de planificar
          </span>

          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#252321] mt-2 mb-6 font-normal">
            Organizar un matrimonio no debería convertirse en otro trabajo.
          </h2>

          <p className="text-base text-[#765D4B] max-w-2xl mx-auto mb-14 leading-relaxed">
            Cuando te comprometes, la emoción inicial suele chocar con la dispersión de información:
            listas de Excel desactualizadas, chats de WhatsApp con confirmaciones perdidas y cotizaciones en papel.
          </p>

          {/* Cuadrícula de Desafíos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            
            <div className="p-6 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B]">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-[#252321]">Información dispersa</h3>
              <p className="text-xs text-[#765D4B] leading-relaxed">
                Notas en cuadernos, capturas de pantalla, archivos guardados en diferentes computadoras que nadie encuentra.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B]">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-[#252321]">Invitados difíciles de controlar</h3>
              <p className="text-xs text-[#765D4B] leading-relaxed">
                Incertidumbre sobre cuántos acompañantes asistirán, restricciones de comida y pases duplicados.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B]">
                <DollarSign className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-[#252321]">Presupuestos desorganizados</h3>
              <p className="text-xs text-[#765D4B] leading-relaxed">
                Gastos imprevistos, señas pagadas sin registrar y dificultad para ver el costo total real del matrimonio.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B]">
                <Briefcase className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-[#252321]">Proveedores y compromisos</h3>
              <p className="text-xs text-[#765D4B] leading-relaxed">
                Teléfonos perdidos, contratos sin centralizar y fechas de cancelación olvidadas en correos viejos.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B]">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-[#252321]">Cambios de último momento</h3>
              <p className="text-xs text-[#765D4B] leading-relaxed">
                Invitados que cancelan el día anterior o agregan acompañantes, obligando a rehacer las mesas a mano.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B]">
                <Share2 className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-[#252321]">Coordinación desgastante</h3>
              <p className="text-xs text-[#765D4B] leading-relaxed">
                Discusiones sobre quién llamó a qué proveedor o quién actualizó la lista final de asistentes.
              </p>
            </div>

          </div>

          {/* Cierre Editorial */}
          <div className="mt-14 max-w-2xl mx-auto p-6 rounded-2xl bg-[#F8F5F0] border border-[#D8C7B5] text-center">
            <p className="font-serif text-lg sm:text-xl text-[#252321] italic">
              "Por eso creamos CASANOVIA: para que tengas el control de cada detalle sin perder de vista lo verdaderamente importante."
            </p>
          </div>

        </div>
      </section>


      {/* =========================================================================
          SECCIÓN 3. CÓMO FUNCIONA CASANOVIA
      ========================================================================= */}
      <section id="como-funciona" className="py-20 bg-[#F8F5F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[11px] font-semibold tracking-widest uppercase text-[#765D4B]">
              Metodología clara
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252321] mt-2 font-normal">
              Tu matrimonio organizado en tres pasos.
            </h2>
            <p className="text-sm text-[#765D4B] mt-3">
              Un flujo intuitivo pensado para novias y parejas que valoran su tiempo y buscan claridad desde el primer día.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Paso 01 */}
            <div className="bg-white rounded-3xl p-8 border border-[#E9DFD2] shadow-sm flex flex-col justify-between relative group hover:border-[#D8C7B5] transition-all">
              <div>
                <span className="text-4xl font-serif text-[#D8C7B5] font-light">01</span>
                <h3 className="text-base font-bold text-[#252321] tracking-wider uppercase mt-4 mb-2">
                  Crea tu Espacio
                </h3>
                <p className="text-xs text-[#765D4B] leading-relaxed">
                  Registra tu matrimonio, define la fecha, los lugares de ceremonia y recepción, y personaliza los datos iniciales de tu evento.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-[#F8F5F0] flex items-center gap-2 text-[11px] font-medium text-[#765D4B]">
                <Check className="w-3.5 h-3.5 text-[#765D4B]" />
                <span>Configuración en menos de 2 minutos</span>
              </div>
            </div>

            {/* Paso 02 */}
            <div className="bg-white rounded-3xl p-8 border border-[#E9DFD2] shadow-sm flex flex-col justify-between relative group hover:border-[#D8C7B5] transition-all">
              <div>
                <span className="text-4xl font-serif text-[#D8C7B5] font-light">02</span>
                <h3 className="text-base font-bold text-[#252321] tracking-wider uppercase mt-4 mb-2">
                  Organiza Cada Detalle
                </h3>
                <p className="text-xs text-[#765D4B] leading-relaxed">
                  Administra tu lista de invitados, registra gastos en tu presupuesto, distribuye mesas con croquis visual y diseña tu invitación digital.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-[#F8F5F0] flex items-center gap-2 text-[11px] font-medium text-[#765D4B]">
                <Check className="w-3.5 h-3.5 text-[#765D4B]" />
                <span>Módulos interconectados en vivo</span>
              </div>
            </div>

            {/* Paso 03 */}
            <div className="bg-white rounded-3xl p-8 border border-[#E9DFD2] shadow-sm flex flex-col justify-between relative group hover:border-[#D8C7B5] transition-all">
              <div>
                <span className="text-4xl font-serif text-[#D8C7B5] font-light">03</span>
                <h3 className="text-base font-bold text-[#252321] tracking-wider uppercase mt-4 mb-2">
                  Comparte y Disfruta
                </h3>
                <p className="text-xs text-[#765D4B] leading-relaxed">
                  Envía el enlace de tu invitación por WhatsApp, recibe confirmaciones RSVP en tiempo real y accede a tu información desde cualquier dispositivo.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-[#F8F5F0] flex items-center gap-2 text-[11px] font-medium text-[#765D4B]">
                <Check className="w-3.5 h-3.5 text-[#765D4B]" />
                <span>Pases digitales únicos para invitados</span>
              </div>
            </div>

          </div>

        </div>
      </section>


      {/* =========================================================================
          SECCIÓN 4. DESCUBRE TODO LO QUE PUEDES ORGANIZAR
      ========================================================================= */}
      <section id="funcionalidades" className="py-20 bg-white border-t border-[#E9DFD2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-[11px] font-semibold tracking-widest uppercase text-[#765D4B]">
              Funcionalidades integradas
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252321] mt-2 font-normal">
              Descubre todo lo que puedes organizar.
            </h2>
            <p className="text-sm text-[#765D4B] mt-3">
              Herramientas profesionales implementadas y operativas en el sistema, diseñadas con rigurosidad estética y practicidad.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            
            {/* A. Invitaciones Digitales */}
            <div className="p-7 rounded-3xl bg-[#F8F5F0] border border-[#E9DFD2] hover:border-[#D8C7B5] transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B] mb-5">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-[#252321] mb-2">Invitaciones Digitales</h3>
                <p className="text-xs text-[#765D4B] leading-relaxed mb-4">
                  Diseño visual personalizado con WeddingCraft: incorpora fotos de la pareja, música de fondo, cuenta regresiva, mapas con Google Maps/Waze y código de vestimenta.
                </p>
                <ul className="space-y-1.5 text-[11px] text-[#765D4B]">
                  <li className="flex items-center gap-2">• Enlace web propio para compartir por WhatsApp</li>
                  <li className="flex items-center gap-2">• Pase digital individual con código QR seguro</li>
                  <li className="flex items-center gap-2">• Actualización en tiempo real sin reimprimir</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E9DFD2]/60 flex items-center justify-between text-[11px] font-semibold text-[#252321]">
                <span>Módulo WeddingCraft</span>
                <ChevronRight className="w-4 h-4 text-[#765D4B]" />
              </div>
            </div>

            {/* B. Gestión de Invitados */}
            <div className="p-7 rounded-3xl bg-[#F8F5F0] border border-[#E9DFD2] hover:border-[#D8C7B5] transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B] mb-5">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-[#252321] mb-2">Gestión de Invitados &amp; RSVP</h3>
                <p className="text-xs text-[#765D4B] leading-relaxed mb-4">
                  Control exacto de asistentes por familia o acompañante, asignación de pases individuales y confirmación de asistencia en línea directa.
                </p>
                <ul className="space-y-1.5 text-[11px] text-[#765D4B]">
                  <li className="flex items-center gap-2">• Importación y exportación masiva en Excel</li>
                  <li className="flex items-center gap-2">• Restricciones alimentarias y notas dietéticas</li>
                  <li className="flex items-center gap-2">• Búsqueda rápida por nombre o código de pase</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E9DFD2]/60 flex items-center justify-between text-[11px] font-semibold text-[#252321]">
                <span>Confirmación en Tiempo Real</span>
                <ChevronRight className="w-4 h-4 text-[#765D4B]" />
              </div>
            </div>

            {/* C. Distribución de Mesas */}
            <div className="p-7 rounded-3xl bg-[#F8F5F0] border border-[#E9DFD2] hover:border-[#D8C7B5] transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B] mb-5">
                  <LayoutGrid className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-[#252321] mb-2">Distribución de Mesas</h3>
                <p className="text-xs text-[#765D4B] leading-relaxed mb-4">
                  Asigna invitados a mesas redondas, cuadradas o rectangulares. Visualiza el aforo por mesa y ubica a tus familiares y amistades estratégicamente.
                </p>
                <ul className="space-y-1.5 text-[11px] text-[#765D4B]">
                  <li className="flex items-center gap-2">• Diseñador de plano visual (Floor Plan)</li>
                  <li className="flex items-center gap-2">• Control de capacidad máxima por mesa</li>
                  <li className="flex items-center gap-2">• Reporte impreso de seating chart para el salón</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E9DFD2]/60 flex items-center justify-between text-[11px] font-semibold text-[#252321]">
                <span>Plano &amp; Croquis de Sala</span>
                <ChevronRight className="w-4 h-4 text-[#765D4B]" />
              </div>
            </div>

            {/* D. Presupuesto */}
            <div className="p-7 rounded-3xl bg-[#F8F5F0] border border-[#E9DFD2] hover:border-[#D8C7B5] transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B] mb-5">
                  <DollarSign className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-[#252321] mb-2">Control de Presupuesto</h3>
                <p className="text-xs text-[#765D4B] leading-relaxed mb-4">
                  Seguimiento financiero categorizado (Catering, Fotografía, Vestimenta, Música, Decoración) con montos estimados, reales y pagos pendientes.
                </p>
                <ul className="space-y-1.5 text-[11px] text-[#765D4B]">
                  <li className="flex items-center gap-2">• Balance global y saldo pendiente</li>
                  <li className="flex items-center gap-2">• Moneda configurable (Soles, Dólares, etc.)</li>
                  <li className="flex items-center gap-2">• Registro detallado de anticipos y cuotas</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E9DFD2]/60 flex items-center justify-between text-[11px] font-semibold text-[#252321]">
                <span>Finanzas Claras</span>
                <ChevronRight className="w-4 h-4 text-[#765D4B]" />
              </div>
            </div>

            {/* E. Proveedores */}
            <div className="p-7 rounded-3xl bg-[#F8F5F0] border border-[#E9DFD2] hover:border-[#D8C7B5] transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B] mb-5">
                  <Briefcase className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-[#252321] mb-2">Directorio de Proveedores</h3>
                <p className="text-xs text-[#765D4B] leading-relaxed mb-4">
                  Centraliza los datos de contacto, contratos acordados, teléfono de coordinación y estado de cada servicio contratado para tu celebración.
                </p>
                <ul className="space-y-1.5 text-[11px] text-[#765D4B]">
                  <li className="flex items-center gap-2">• Estado: Cotizado, Contratado o Pagado</li>
                  <li className="flex items-center gap-2">• Acceso directo a teléfono y correo</li>
                  <li className="flex items-center gap-2">• Enlace directo con los items del presupuesto</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E9DFD2]/60 flex items-center justify-between text-[11px] font-semibold text-[#252321]">
                <span>Gestión de Contrataciones</span>
                <ChevronRight className="w-4 h-4 text-[#765D4B]" />
              </div>
            </div>

            {/* F. Cronograma y Tareas */}
            <div className="p-7 rounded-3xl bg-[#F8F5F0] border border-[#E9DFD2] hover:border-[#D8C7B5] transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-white border border-[#E9DFD2] flex items-center justify-center text-[#765D4B] mb-5">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-[#252321] mb-2">Cronograma &amp; Tareas</h3>
                <p className="text-xs text-[#765D4B] leading-relaxed mb-4">
                  Línea de tiempo paso a paso para el día de la boda (Maquillaje, Fotos, Ceremonia, Vals, Cena) y lista de pendientes ordenadas por meses previos.
                </p>
                <ul className="space-y-1.5 text-[11px] text-[#765D4B]">
                  <li className="flex items-center gap-2">• Secuencia horaria del gran día</li>
                  <li className="flex items-center gap-2">• Checklists con más de 70 tareas esenciales</li>
                  <li className="flex items-center gap-2">• Reporte imprimible para coordinadores</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E9DFD2]/60 flex items-center justify-between text-[11px] font-semibold text-[#252321]">
                <span>Minuto a Minuto</span>
                <ChevronRight className="w-4 h-4 text-[#765D4B]" />
              </div>
            </div>

          </div>

        </div>
      </section>


      {/* =========================================================================
          SECCIÓN 5. DEMOSTRACIÓN INTERACTIVA
      ========================================================================= */}
      <section id="demostracion" className="py-20 bg-[#F8F5F0] border-t border-[#E9DFD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-[11px] font-semibold tracking-widest uppercase text-[#765D4B]">
              Experiencia visual
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252321] mt-2 font-normal">
              Descubre cómo sería organizar tu matrimonio con CASANOVIA.
            </h2>
            <p className="text-sm text-[#765D4B] mt-3">
              Selecciona cualquier categoría para explorar la interfaz interactiva y descubrir la simplicidad con la que gestionarás cada área.
            </p>
          </div>

          {/* Selector de Pestañas Interactivas */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            <button
              onClick={() => setActiveDemoTab('invitados')}
              className={`px-4 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeDemoTab === 'invitados' 
                  ? 'bg-[#252321] text-white shadow-sm' 
                  : 'bg-white text-[#765D4B] border border-[#E9DFD2] hover:bg-[#E9DFD2]/40'
              }`}
            >
              Invitados &amp; RSVP
            </button>
            <button
              onClick={() => setActiveDemoTab('presupuesto')}
              className={`px-4 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeDemoTab === 'presupuesto' 
                  ? 'bg-[#252321] text-white shadow-sm' 
                  : 'bg-white text-[#765D4B] border border-[#E9DFD2] hover:bg-[#E9DFD2]/40'
              }`}
            >
              Presupuesto
            </button>
            <button
              onClick={() => setActiveDemoTab('mesas')}
              className={`px-4 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeDemoTab === 'mesas' 
                  ? 'bg-[#252321] text-white shadow-sm' 
                  : 'bg-white text-[#765D4B] border border-[#E9DFD2] hover:bg-[#E9DFD2]/40'
              }`}
            >
              Plano de Mesas
            </button>
            <button
              onClick={() => setActiveDemoTab('proveedores')}
              className={`px-4 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeDemoTab === 'proveedores' 
                  ? 'bg-[#252321] text-white shadow-sm' 
                  : 'bg-white text-[#765D4B] border border-[#E9DFD2] hover:bg-[#E9DFD2]/40'
              }`}
            >
              Proveedores
            </button>
            <button
              onClick={() => setActiveDemoTab('cronograma')}
              className={`px-4 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeDemoTab === 'cronograma' 
                  ? 'bg-[#252321] text-white shadow-sm' 
                  : 'bg-white text-[#765D4B] border border-[#E9DFD2] hover:bg-[#E9DFD2]/40'
              }`}
            >
              Cronograma
            </button>
            <button
              onClick={() => setActiveDemoTab('invitacion')}
              className={`px-4 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeDemoTab === 'invitacion' 
                  ? 'bg-[#252321] text-white shadow-sm' 
                  : 'bg-white text-[#765D4B] border border-[#E9DFD2] hover:bg-[#E9DFD2]/40'
              }`}
            >
              Invitación Web &amp; QR
            </button>
          </div>

          {/* Panel Interactivo Demostrativo */}
          <div className="bg-white rounded-3xl p-6 sm:p-9 border border-[#E9DFD2] shadow-sm transition-all duration-300">
            
            {/* DEMO 1: INVITADOS */}
            {activeDemoTab === 'invitados' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#F8F5F0] gap-3">
                  <div>
                    <h4 className="font-bold text-sm text-[#252321]">Lista de Asistentes &amp; Confirmaciones</h4>
                    <p className="text-xs text-[#765D4B]">180 Invitados • 142 Confirmados • 18 Mesas asignadas</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-3 py-1 bg-[#E9DFD2]/60 text-[#765D4B] rounded-full">
                      Ejemplo Ilustrativo
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E9DFD2] text-[#A18D7B] uppercase text-[10px] tracking-wider">
                        <th className="py-2.5 px-3">Invitado Principal</th>
                        <th className="py-2.5 px-3">Categoría</th>
                        <th className="py-2.5 px-3">Pases</th>
                        <th className="py-2.5 px-3">Estado RSVP</th>
                        <th className="py-2.5 px-3">Mesa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8F5F0]">
                      <tr>
                        <td className="py-3 px-3 font-semibold text-[#252321]">Familia Mendoza Álvarez</td>
                        <td className="py-3 px-3 text-[#765D4B]">Familia Novia</td>
                        <td className="py-3 px-3 text-[#252321]">4 pases</td>
                        <td className="py-3 px-3"><span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">Confirmado</span></td>
                        <td className="py-3 px-3 text-[#765D4B]">Mesa 02 (Familia)</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 font-semibold text-[#252321]">Dra. Claudia Valdivia</td>
                        <td className="py-3 px-3 text-[#765D4B]">Amigos Universidad</td>
                        <td className="py-3 px-3 text-[#252321]">2 pases</td>
                        <td className="py-3 px-3"><span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">Confirmado</span></td>
                        <td className="py-3 px-3 text-[#765D4B]">Mesa 06 (Médicos)</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 font-semibold text-[#252321]">Arq. Carlos Barrenechea</td>
                        <td className="py-3 px-3 text-[#765D4B]">Testigo Novio</td>
                        <td className="py-3 px-3 text-[#252321]">2 pases</td>
                        <td className="py-3 px-3"><span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold">Pendiente</span></td>
                        <td className="py-3 px-3 text-[#765D4B]">Mesa de Honor</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#765D4B]">
                  <span>Cada invitado recibe un pase digital con código QR único para un ingreso ágil en puerta.</span>
                  <button onClick={handleOpenAuth} className="font-bold text-[#252321] hover:underline shrink-0">
                    Probar módulo en mi evento &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* DEMO 2: PRESUPUESTO */}
            {activeDemoTab === 'presupuesto' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#F8F5F0] gap-3">
                  <div>
                    <h4 className="font-bold text-sm text-[#252321]">Control de Gastos &amp; Pagos</h4>
                    <p className="text-xs text-[#765D4B]">Presupuesto Asignado: S/. 45,000 • Pagado: S/. 28,500 • Saldo: S/. 16,500</p>
                  </div>
                  <span className="text-[11px] font-semibold px-3 py-1 bg-[#E9DFD2]/60 text-[#765D4B] rounded-full">
                    Ejemplo Ilustrativo
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-[#252321]">Catering Gourmet &amp; Barra Libre (180 pax)</div>
                      <div className="text-[11px] text-[#A18D7B]">Proveedor: Banquetes Gourmet Delicias</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-[#252321]">S/. 18,000</div>
                      <div className="text-[10px] text-emerald-700 font-semibold">S/. 10,000 pagado (Seña 55%)</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-[#252321]">Fotografía &amp; Video Cinematográfico</div>
                      <div className="text-[11px] text-[#A18D7B]">Proveedor: Studio Lumière Bodas</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-[#252321]">S/. 4,500</div>
                      <div className="text-[10px] text-emerald-700 font-semibold">S/. 2,500 pagado (50%)</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-[#252321]">Música en Vivo &amp; DJ Profesional</div>
                      <div className="text-[11px] text-[#A18D7B]">Proveedor: Orquesta Sabor &amp; Ritmo</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-[#252321]">S/. 6,000</div>
                      <div className="text-[10px] text-emerald-700 font-semibold">Totalmente cubierto</div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#765D4B]">
                  <span>Visualiza la salud financiera de tu matrimonio en todo momento y evita sobrecostos imprevistos.</span>
                  <button onClick={handleOpenAuth} className="font-bold text-[#252321] hover:underline shrink-0">
                    Comenzar mi presupuesto &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* DEMO 3: MESAS */}
            {activeDemoTab === 'mesas' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#F8F5F0] gap-3">
                  <div>
                    <h4 className="font-bold text-sm text-[#252321]">Plano de Salón &amp; Seating Chart</h4>
                    <p className="text-xs text-[#765D4B]">18 Mesas configuradas • Distribución visual rápida y armónica</p>
                  </div>
                  <span className="text-[11px] font-semibold px-3 py-1 bg-[#E9DFD2]/60 text-[#765D4B] rounded-full">
                    Ejemplo Ilustrativo
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#D8C7B5] text-center">
                    <div className="text-xs font-bold text-[#252321] mb-1">Mesa Principal (Novios)</div>
                    <div className="text-2xl font-serif text-[#765D4B] my-2">2 / 2</div>
                    <div className="text-[11px] text-[#765D4B]">Sofía &amp; Mateo</div>
                    <span className="mt-2 inline-block px-2 py-0.5 rounded-full text-[9px] bg-emerald-100 text-emerald-800 font-bold">Completa</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] text-center">
                    <div className="text-xs font-bold text-[#252321] mb-1">Mesa 01: Padres Novia</div>
                    <div className="text-2xl font-serif text-[#765D4B] my-2">10 / 10</div>
                    <div className="text-[11px] text-[#765D4B]">Familia Directa</div>
                    <span className="mt-2 inline-block px-2 py-0.5 rounded-full text-[9px] bg-emerald-100 text-emerald-800 font-bold">Completa</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] text-center">
                    <div className="text-xs font-bold text-[#252321] mb-1">Mesa 05: Amigos Colegio</div>
                    <div className="text-2xl font-serif text-[#765D4B] my-2">8 / 10</div>
                    <div className="text-[11px] text-[#765D4B]">2 asientos disponibles</div>
                    <span className="mt-2 inline-block px-2 py-0.5 rounded-full text-[9px] bg-blue-100 text-blue-800 font-bold">Disponible</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#765D4B]">
                  <span>Genera el reporte imprimible de mesas para entregarlo al maître o anfitriones del salón.</span>
                  <button onClick={handleOpenAuth} className="font-bold text-[#252321] hover:underline shrink-0">
                    Ver diseñador de mesas &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* DEMO 4: PROVEEDORES */}
            {activeDemoTab === 'proveedores' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#F8F5F0] gap-3">
                  <div>
                    <h4 className="font-bold text-sm text-[#252321]">Directorio de Servicios Contratados</h4>
                    <p className="text-xs text-[#765D4B]">8 Proveedores registrados • Contactos y acuerdos en un solo lugar</p>
                  </div>
                  <span className="text-[11px] font-semibold px-3 py-1 bg-[#E9DFD2]/60 text-[#765D4B] rounded-full">
                    Ejemplo Ilustrativo
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#252321]">Hacienda Los Eucaliptos</span>
                      <span className="px-2 py-0.5 rounded-full text-[9px] bg-emerald-100 text-emerald-800 font-bold">Contratado</span>
                    </div>
                    <div className="text-[#765D4B] text-[11px]">Categoría: Local &amp; Locación</div>
                    <div className="text-[#765D4B] text-[11px]">Contacto: Sra. Patricia Gómez (+51 987 654 321)</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#252321]">Floristería Alta Gracia</span>
                      <span className="px-2 py-0.5 rounded-full text-[9px] bg-emerald-100 text-emerald-800 font-bold">Contratado</span>
                    </div>
                    <div className="text-[#765D4B] text-[11px]">Categoría: Arreglos &amp; Ramo de Novia</div>
                    <div className="text-[#765D4B] text-[11px]">Contacto: Rodrigo Flores (+51 912 345 678)</div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#765D4B]">
                  <span>Nunca más busques un contrato en tu bandeja de correos el mismo día del evento.</span>
                  <button onClick={handleOpenAuth} className="font-bold text-[#252321] hover:underline shrink-0">
                    Administrar mis proveedores &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* DEMO 5: CRONOGRAMA */}
            {activeDemoTab === 'cronograma' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#F8F5F0] gap-3">
                  <div>
                    <h4 className="font-bold text-sm text-[#252321]">Cronograma Minuto a Minuto</h4>
                    <p className="text-xs text-[#765D4B]">Secuencia del día de la boda para una coordinación impecable</p>
                  </div>
                  <span className="text-[11px] font-semibold px-3 py-1 bg-[#E9DFD2]/60 text-[#765D4B] rounded-full">
                    Ejemplo Ilustrativo
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#F8F5F0] border border-[#E9DFD2] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-[#765D4B]">14:00</span>
                      <span className="text-[#252321] font-medium">Preparación de Novia &amp; Sesión de Maquillaje</span>
                    </div>
                    <span className="text-[10px] text-[#A18D7B]">Suite Hacienda</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F8F5F0] border border-[#E9DFD2] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-[#765D4B]">16:30</span>
                      <span className="text-[#252321] font-medium">Ceremonia Religiosa / Civil</span>
                    </div>
                    <span className="text-[10px] text-[#A18D7B]">Capilla Central</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F8F5F0] border border-[#E9DFD2] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-[#765D4B]">18:00</span>
                      <span className="text-[#252321] font-medium">Cóctel de Bienvenida &amp; Sesión de Fotos</span>
                    </div>
                    <span className="text-[10px] text-[#A18D7B]">Jardín Principal</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F8F5F0] border border-[#E9DFD2] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-[#765D4B]">19:30</span>
                      <span className="text-[#252321] font-medium">Ingreso de Novios, Vals &amp; Brindis de Honor</span>
                    </div>
                    <span className="text-[10px] text-[#A18D7B]">Salón de Recepciones</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#765D4B]">
                  <span>Sincroniza los horarios con tu fotógrafo, orquesta y maestro de ceremonias con anticipación.</span>
                  <button onClick={handleOpenAuth} className="font-bold text-[#252321] hover:underline shrink-0">
                    Crear mi cronograma &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* DEMO 6: INVITACIÓN WEB */}
            {activeDemoTab === 'invitacion' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#F8F5F0] gap-3">
                  <div>
                    <h4 className="font-bold text-sm text-[#252321]">Invitación Digital Interactiva con Pase QR</h4>
                    <p className="text-xs text-[#765D4B]">Diseñada para impresionar en smartphones con animaciones elegantes</p>
                  </div>
                  <span className="text-[11px] font-semibold px-3 py-1 bg-[#E9DFD2]/60 text-[#765D4B] rounded-full">
                    Ejemplo Ilustrativo
                  </span>
                </div>

                <div className="max-w-md mx-auto p-6 rounded-3xl bg-[#F8F5F0] border border-[#D8C7B5] text-center space-y-4">
                  <div className="text-[10px] uppercase tracking-widest text-[#A18D7B]">Nuestra Boda</div>
                  <div className="font-serif text-2xl text-[#252321]">Sofía &amp; Mateo</div>
                  <div className="text-xs text-[#765D4B]">Sábado, 24 de Octubre de 2026 • 16:30 hrs</div>
                  <div className="p-4 bg-white rounded-2xl border border-[#E9DFD2] inline-block">
                    <QrCode className="w-24 h-24 text-[#252321] mx-auto" />
                    <div className="text-[10px] font-mono text-[#A18D7B] mt-1.5">PASE: BODA-2410-084</div>
                  </div>
                  <div className="text-xs text-[#765D4B]">
                    Botones para confirmar asistencia, ver mapa en Waze, código de vestimenta y cuenta regresiva activa.
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#E9DFD2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#765D4B]">
                  <span>Tus invitados reciben una experiencia fluida sin necesidad de descargar ninguna aplicación.</span>
                  <button onClick={handleOpenAuth} className="font-bold text-[#252321] hover:underline shrink-0">
                    Diseñar mi invitación digital &rarr;
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>
      </section>


      {/* =========================================================================
          SECCIÓN 6. ORGANIZACIÓN COMPARTIDA
      ========================================================================= */}
      <section id="organizacion-compartida" className="py-20 bg-white border-t border-[#E9DFD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-6 space-y-6">
              <span className="text-[11px] font-semibold tracking-widest uppercase text-[#765D4B]">
                Colaboración genuina
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#252321] font-normal leading-tight">
                Este matrimonio es de los dos.<br />
                <span className="italic font-light text-[#765D4B]">La organización también.</span>
              </h2>
              <p className="text-sm text-[#765D4B] leading-relaxed">
                CASANOVIA está concebida para que ambos puedan acceder desde sus propios dispositivos, revisar los mismos datos y tomar decisiones conjuntas con total transparencia.
              </p>

              <div className="space-y-3.5 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#E9DFD2] flex items-center justify-center text-[#765D4B] shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#252321]">Compartir responsabilidades</h3>
                    <p className="text-xs text-[#765D4B]">Uno puede coordinar la música y la locación mientras la otra gestiona las invitaciones y el seating.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#E9DFD2] flex items-center justify-center text-[#765D4B] shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#252321]">Información centralizada y actualizada</h3>
                    <p className="text-xs text-[#765D4B]">Cero dudas sobre si un proveedor fue pagado o si un invitado confirmó con la familia.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#E9DFD2] flex items-center justify-center text-[#765D4B] shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#252321]">Compatibilidad con Wedding Planner</h3>
                    <p className="text-xs text-[#765D4B]">Si deciden contar con el apoyo de un organizador, este puede consultar los mismos reportes sin intermediarios.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleOpenAuth}
                  className="px-6 py-3 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#252321] text-white hover:bg-[#765D4B] transition-all cursor-pointer"
                >
                  Empezar a planificar en pareja
                </button>
              </div>
            </div>

            {/* Ilustración de Roles */}
            <div className="lg:col-span-6 bg-[#F8F5F0] rounded-3xl p-7 sm:p-9 border border-[#E9DFD2] space-y-5">
              <div className="text-xs font-bold text-[#252321] uppercase tracking-wider text-center">
                Ecosistema de Colaboración
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E9DFD2] flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#E9DFD2]/60 flex items-center justify-center text-[#765D4B] font-bold text-xs">
                  NOVIA
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-[#252321]">Anfitriona Principal</div>
                  <div className="text-[11px] text-[#765D4B]">Control de diseño, lista familiar, vestimenta y cronograma.</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E9DFD2] flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#E9DFD2]/60 flex items-center justify-center text-[#765D4B] font-bold text-xs">
                  NOVIO
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-[#252321]">Anfitrión Principal</div>
                  <div className="text-[11px] text-[#765D4B]">Control de presupuesto, lista de amigos, licores y logística.</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E9DFD2] flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#D8C7B5]/40 flex items-center justify-center text-[#765D4B] font-bold text-xs">
                  PLANNER
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-[#252321]">Coordinación / Wedding Planner</div>
                  <div className="text-[11px] text-[#765D4B]">Supervisión de tiempos, asignación de mesas y control de accesos en puerta.</div>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>


      {/* =========================================================================
          SECCIÓN 7. DISEÑADA PARA TU FORMA DE ORGANIZAR
      ========================================================================= */}
      <section className="py-20 bg-[#F8F5F0] border-t border-[#E9DFD2]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <span className="text-[11px] font-semibold tracking-widest uppercase text-[#765D4B]">
            Libertad y claridad
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#252321] mt-2 mb-12 font-normal">
            Organiza a tu manera. Con las herramientas adecuadas.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            
            <div className="p-7 rounded-3xl bg-white border border-[#E9DFD2] space-y-3">
              <span className="text-xs font-bold tracking-widest uppercase text-[#765D4B]">01 • AUTONOMÍA</span>
              <h3 className="font-serif text-lg font-bold text-[#252321]">Toma tus propias decisiones</h3>
              <p className="text-xs text-[#765D4B] leading-relaxed">
                No estás obligada a contratar un wedding planner para tener tu boda perfectamente coordinada. Si decides hacerlo sola o con tu pareja, tendrás la estructura de una profesional.
              </p>
            </div>

            <div className="p-7 rounded-3xl bg-white border border-[#E9DFD2] space-y-3">
              <span className="text-xs font-bold tracking-widest uppercase text-[#765D4B]">02 • ORGANIZACIÓN</span>
              <h3 className="font-serif text-lg font-bold text-[#252321]">Centraliza los detalles</h3>
              <p className="text-xs text-[#765D4B] leading-relaxed">
                Olvídate de buscar cotizaciones en correos viejos o listas de invitados desactualizadas en WhatsApp. Todo queda registrado y clasificado en un solo punto seguro.
              </p>
            </div>

            <div className="p-7 rounded-3xl bg-white border border-[#E9DFD2] space-y-3">
              <span className="text-xs font-bold tracking-widest uppercase text-[#765D4B]">03 • FLEXIBILIDAD</span>
              <h3 className="font-serif text-lg font-bold text-[#252321]">Acceso permanente</h3>
              <p className="text-xs text-[#765D4B] leading-relaxed">
                Consulta tu presupuesto desde tu smartphone mientras visitas una tienda de vestidos, o diseña las mesas con comodidad desde tu laptop en casa.
              </p>
            </div>

          </div>

        </div>
      </section>


      {/* =========================================================================
          SECCIÓN 8. EL DÍA DE TU MATRIMONIO
      ========================================================================= */}
      <section className="py-24 bg-[#252321] text-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
          
          <div className="w-12 h-12 rounded-full bg-[#765D4B]/50 border border-[#A18D7B]/40 flex items-center justify-center text-[#D8C7B5] mx-auto">
            <Heart className="w-5 h-5 fill-current" />
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#F8F5F0] leading-tight">
            El día que tanto esperaste merece toda tu atención.
          </h2>

          <p className="text-sm sm:text-base text-[#D8C7B5] max-w-2xl mx-auto font-light leading-relaxed">
            Cada detalle merece estar organizado. Cada momento merece ser vivido. Deja que CASANOVIA te ayude a mantener el control de la planificación para que puedas concentrarte en disfrutar tu celebración.
          </p>

          <div className="pt-4">
            <button
              onClick={handleOpenAuth}
              className="px-8 py-3.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#F8F5F0] text-[#252321] hover:bg-[#E9DFD2] transition-all shadow-lg active:scale-98 cursor-pointer"
            >
              Comenzar a planificar mi celebración
            </button>
          </div>

        </div>
      </section>


      {/* =========================================================================
          SECCIÓN 9. PREGUNTAS FRECUENTES (ACORDEÓN)
      ========================================================================= */}
      <section id="faq" className="py-20 bg-white border-t border-[#E9DFD2]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[11px] font-semibold tracking-widest uppercase text-[#765D4B]">
              Claridad total
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252321] mt-2 font-normal">
              Preguntas Frecuentes.
            </h2>
            <p className="text-sm text-[#765D4B] mt-2">
              Respuestas transparentes sobre las características y condiciones reales del sistema.
            </p>
          </div>

          <div className="space-y-3.5">
            
            {/* Pregunta 1 */}
            <div className="border border-[#E9DFD2] rounded-2xl overflow-hidden bg-[#F8F5F0]/60 transition-colors">
              <button
                onClick={() => toggleFaq(0)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-bold text-[#252321] hover:text-[#765D4B] cursor-pointer"
              >
                <span>1. ¿Qué es CASANOVIA?</span>
                <ChevronDown className={`w-4 h-4 text-[#765D4B] transition-transform duration-200 ${openFaq === 0 ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === 0 && (
                <div className="px-6 pb-5 text-xs text-[#765D4B] leading-relaxed border-t border-[#E9DFD2]/60 pt-3">
                  CASANOVIA es el ecosistema digital integral que permite a novias y parejas organizar, administrar y coordinar su matrimonio desde un solo lugar: lista de invitados con RSVP en vivo, invitaciones digitales interactivas, planos de mesas, presupuesto, proveedores y cronograma.
                </div>
              )}
            </div>

            {/* Pregunta 2 */}
            <div className="border border-[#E9DFD2] rounded-2xl overflow-hidden bg-[#F8F5F0]/60 transition-colors">
              <button
                onClick={() => toggleFaq(1)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-bold text-[#252321] hover:text-[#765D4B] cursor-pointer"
              >
                <span>2. ¿Necesito contratar un wedding planner para usar la plataforma?</span>
                <ChevronDown className={`w-4 h-4 text-[#765D4B] transition-transform duration-200 ${openFaq === 1 ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === 1 && (
                <div className="px-6 pb-5 text-xs text-[#765D4B] leading-relaxed border-t border-[#E9DFD2]/60 pt-3">
                  No. CASANOVIA está diseñada para darte completa autonomía. Puedes organizar tu boda personalmente junto a tu pareja. Si más adelante decides contratar a un organizador profesional, este podrá acceder y coordinar sobre la misma información.
                </div>
              )}
            </div>

            {/* Pregunta 3 */}
            <div className="border border-[#E9DFD2] rounded-2xl overflow-hidden bg-[#F8F5F0]/60 transition-colors">
              <button
                onClick={() => toggleFaq(2)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-bold text-[#252321] hover:text-[#765D4B] cursor-pointer"
              >
                <span>3. ¿Puedo organizar mi matrimonio junto a mi pareja?</span>
                <ChevronDown className={`w-4 h-4 text-[#765D4B] transition-transform duration-200 ${openFaq === 2 ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === 2 && (
                <div className="px-6 pb-5 text-xs text-[#765D4B] leading-relaxed border-t border-[#E9DFD2]/60 pt-3">
                  Sí. La plataforma permite el acceso conjunto de ambos novios para compartir la gestión de invitados, gastos y decisiones sin duplicar información ni perder el control.
                </div>
              )}
            </div>

            {/* Pregunta 4 */}
            <div className="border border-[#E9DFD2] rounded-2xl overflow-hidden bg-[#F8F5F0]/60 transition-colors">
              <button
                onClick={() => toggleFaq(3)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-bold text-[#252321] hover:text-[#765D4B] cursor-pointer"
              >
                <span>4. ¿Puedo acceder desde mi celular y computadora?</span>
                <ChevronDown className={`w-4 h-4 text-[#765D4B] transition-transform duration-200 ${openFaq === 3 ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === 3 && (
                <div className="px-6 pb-5 text-xs text-[#765D4B] leading-relaxed border-t border-[#E9DFD2]/60 pt-3">
                  Sí. CASANOVIA es una aplicación web 100% responsive. Puedes consultar y registrar datos desde cualquier teléfono inteligente, tablet o computadora con conexión a internet sin necesidad de instalar archivos externos.
                </div>
              )}
            </div>

            {/* Pregunta 5 */}
            <div className="border border-[#E9DFD2] rounded-2xl overflow-hidden bg-[#F8F5F0]/60 transition-colors">
              <button
                onClick={() => toggleFaq(4)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-bold text-[#252321] hover:text-[#765D4B] cursor-pointer"
              >
                <span>5. ¿Mis invitados necesitan registrarse o descargar una app?</span>
                <ChevronDown className={`w-4 h-4 text-[#765D4B] transition-transform duration-200 ${openFaq === 4 ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === 4 && (
                <div className="px-6 pb-5 text-xs text-[#765D4B] leading-relaxed border-t border-[#E9DFD2]/60 pt-3">
                  No. Tus invitados no descargan nada. Al recibir el enlace de tu boda en su WhatsApp, abren directamente la invitación en el navegador de su teléfono, confirman su asistencia con un clic y obtienen su pase digital con código QR.
                </div>
              )}
            </div>

            {/* Pregunta 6 */}
            <div className="border border-[#E9DFD2] rounded-2xl overflow-hidden bg-[#F8F5F0]/60 transition-colors">
              <button
                onClick={() => toggleFaq(5)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-bold text-[#252321] hover:text-[#765D4B] cursor-pointer"
              >
                <span>6. ¿Cómo funcionan las invitaciones digitales?</span>
                <ChevronDown className={`w-4 h-4 text-[#765D4B] transition-transform duration-200 ${openFaq === 5 ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === 5 && (
                <div className="px-6 pb-5 text-xs text-[#765D4B] leading-relaxed border-t border-[#E9DFD2]/60 pt-3">
                  Cuentas con el diseñador visual WeddingCraft para personalizar fotos, colores, música, mapas interactivos con Google Maps y Waze, sugerencias de regalo y vestimenta recomendada. Cada diseño cuenta con enlace público propio.
                </div>
              )}
            </div>

            {/* Pregunta 7 */}
            <div className="border border-[#E9DFD2] rounded-2xl overflow-hidden bg-[#F8F5F0]/60 transition-colors">
              <button
                onClick={() => toggleFaq(6)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-bold text-[#252321] hover:text-[#765D4B] cursor-pointer"
              >
                <span>7. ¿Puedo administrar las confirmaciones de asistencia (RSVP)?</span>
                <ChevronDown className={`w-4 h-4 text-[#765D4B] transition-transform duration-200 ${openFaq === 6 ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === 6 && (
                <div className="px-6 pb-5 text-xs text-[#765D4B] leading-relaxed border-t border-[#E9DFD2]/60 pt-3">
                  Sí. Cuando un invitado confirma o declina desde su invitación, tu lista se actualiza al instante. Además, puedes establecer una fecha límite de confirmación tras la cual el formulario se cierra automáticamente.
                </div>
              )}
            </div>

            {/* Pregunta 8 */}
            <div className="border border-[#E9DFD2] rounded-2xl overflow-hidden bg-[#F8F5F0]/60 transition-colors">
              <button
                onClick={() => toggleFaq(7)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-bold text-[#252321] hover:text-[#765D4B] cursor-pointer"
              >
                <span>8. ¿Puedo modificar la información después de compartir mi invitación?</span>
                <ChevronDown className={`w-4 h-4 text-[#765D4B] transition-transform duration-200 ${openFaq === 7 ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === 7 && (
                <div className="px-6 pb-5 text-xs text-[#765D4B] leading-relaxed border-t border-[#E9DFD2]/60 pt-3">
                  Sí. Al ser una invitación digital, si cambias un horario o actualizas el lugar, basta con guardar los cambios y todos tus invitados verán la versión actualizada sin necesidad de reenviar enlaces ni incurrir en costos de reimpresión.
                </div>
              )}
            </div>

            {/* Pregunta 9 */}
            <div className="border border-[#E9DFD2] rounded-2xl overflow-hidden bg-[#F8F5F0]/60 transition-colors">
              <button
                onClick={() => toggleFaq(8)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-bold text-[#252321] hover:text-[#765D4B] cursor-pointer"
              >
                <span>9. ¿Cómo puedo comenzar a utilizar CASANOVIA?</span>
                <ChevronDown className={`w-4 h-4 text-[#765D4B] transition-transform duration-200 ${openFaq === 8 ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === 8 && (
                <div className="px-6 pb-5 text-xs text-[#765D4B] leading-relaxed border-t border-[#E9DFD2]/60 pt-3">
                  Haz clic en el botón "Comenzar" o "Ingresar" en la barra superior para acceder a tu panel de gestión y empezar a configurar los detalles de tu matrimonio.
                </div>
              )}
            </div>

            {/* Pregunta 10 */}
            <div className="border border-[#E9DFD2] rounded-2xl overflow-hidden bg-[#F8F5F0]/60 transition-colors">
              <button
                onClick={() => toggleFaq(9)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-bold text-[#252321] hover:text-[#765D4B] cursor-pointer"
              >
                <span>10. ¿Qué modalidades o planes de acceso existen?</span>
                <ChevronDown className={`w-4 h-4 text-[#765D4B] transition-transform duration-200 ${openFaq === 9 ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === 9 && (
                <div className="px-6 pb-5 text-xs text-[#765D4B] leading-relaxed border-t border-[#E9DFD2]/60 pt-3">
                  Dispones de opciones flexibles según las necesidades de tu matrimonio. Puedes consultar la sección oficial de planes en casanovia.pe/precios o ingresar directamente a tu cuenta para evaluar la modalidad ideal para tu celebración.
                </div>
              )}
            </div>

          </div>

        </div>
      </section>


      {/* =========================================================================
          SECCIÓN 10. LLAMADA FINAL A LA ACCIÓN (CLOSING CTA)
      ========================================================================= */}
      <section className="py-24 bg-[#F8F5F0] border-t border-[#E9DFD2] text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          <span className="text-[11px] font-semibold tracking-widest uppercase text-[#765D4B]">
            El comienzo de tu celebración
          </span>

          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#252321] font-normal leading-tight">
            Tu historia merece una organización extraordinaria.
          </h2>

          <p className="text-sm sm:text-base text-[#765D4B] max-w-xl mx-auto leading-relaxed">
            Comienza a organizar el matrimonio que siempre imaginaste. CASANOVIA te acompaña en cada detalle.
          </p>

          <div className="pt-2">
            <button
              onClick={handleOpenAuth}
              className="px-9 py-4 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#252321] text-white hover:bg-[#765D4B] transition-all shadow-md active:scale-98 cursor-pointer"
            >
              Comenzar mi matrimonio
            </button>
          </div>

          <div className="pt-4 text-xs font-serif italic text-[#765D4B] tracking-wide">
            Organiza. Coordina. Comparte. Disfruta.
          </div>

        </div>
      </section>


      {/* =========================================================================
          SECCIÓN 11. FOOTER
      ========================================================================= */}
      <footer className="bg-white border-t border-[#E9DFD2] py-14 text-xs text-[#765D4B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-12">
            
            {/* Columna Marca */}
            <div className="md:col-span-5 space-y-4 text-left">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#F8F5F0] border border-[#E9DFD2] flex items-center justify-center">
                  <img src="/n.svg" alt="N" className="w-4 h-4 object-contain" />
                </div>
                <img src="/casanovia.svg" alt="Casanovia" className="h-5 w-auto object-contain" />
              </div>
              <p className="text-xs text-[#765D4B] max-w-sm leading-relaxed">
                Ecosistema digital de bodas para novias y parejas. Planificación, invitaciones interactivas, mesas y control de confirmaciones en tiempo real.
              </p>
            </div>

            {/* Columna Navegación */}
            <div className="md:col-span-3 space-y-2.5 text-left">
              <div className="font-bold text-[#252321] uppercase text-[11px] tracking-wider mb-3">
                Navegación
              </div>
              <div><a href="/bodas" className="hover:text-[#252321] transition-colors">Inicio Bodas</a></div>
              <div><button onClick={() => scrollToSection('como-funciona')} className="hover:text-[#252321] transition-colors cursor-pointer">Cómo funciona</button></div>
              <div><button onClick={() => scrollToSection('funcionalidades')} className="hover:text-[#252321] transition-colors cursor-pointer">Funcionalidades</button></div>
              <div><button onClick={() => scrollToSection('demostracion')} className="hover:text-[#252321] transition-colors cursor-pointer">Demostración</button></div>
              <div><a href="/precios" className="hover:text-[#252321] transition-colors">Planes &amp; Precios</a></div>
            </div>

            {/* Columna Plataforma & Acceso */}
            <div className="md:col-span-4 space-y-2.5 text-left">
              <div className="font-bold text-[#252321] uppercase text-[11px] tracking-wider mb-3">
                Acceso al Sistema
              </div>
              <div>
                <button onClick={handleOpenAuth} className="hover:text-[#252321] transition-colors cursor-pointer">
                  Iniciar Sesión / Registro
                </button>
              </div>
              <div>
                <a href="/novias" className="hover:text-[#252321] transition-colors">
                  Portal Novias
                </a>
              </div>
              <p className="text-[11px] text-[#A18D7B] pt-2">
                Plataforma web compatible con navegadores móviles y de escritorio.
              </p>
            </div>

          </div>

          {/* Línea de Copyright */}
          <div className="pt-8 border-t border-[#F8F5F0] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#A18D7B]">
            <div>
              &copy; {new Date().getFullYear()} CASANOVIA. Todos los derechos reservados.
            </div>
            <div className="flex items-center gap-6">
              <span>Lima, Perú</span>
              <span>•</span>
              <a href="/bodas" className="hover:underline">casanovia.pe/bodas</a>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
};
