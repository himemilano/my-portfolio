import { motion, useScroll, useTransform } from "motion/react";
import { ShoppingBag, Building, Home, MapPin, Phone, ChevronRight, Menu, X, Sparkles, BookOpen, BedDouble, Ruler, ExternalLink, Lock, Youtube, Instagram } from "lucide-react";
import { useState, useEffect, type FormEvent } from "react";
import { logoBase64 } from "./logoBase64";
import { properties, type Property } from "./data/properties";
import vipEncrypted from "./data/properties-vip.json";
import { decryptVipProperties } from "./lib/vip";

type Lang = "ja" | "en";

function renderPropertyCard(property: Property, lang: Lang, index: number, onSelect?: (p: Property) => void) {
  const en = lang === "en";
  const title = en && property.titleEn ? property.titleEn : property.title;
  const price = en && property.priceEn ? property.priceEn : property.price;
  const location = en && property.locationEn ? property.locationEn : property.location;
  const area = en && property.areaEn ? property.areaEn : property.area;
  const status = en && property.statusEn ? property.statusEn : property.status;
  const description = en && property.descriptionEn ? property.descriptionEn : property.description;
  const features = en && property.featuresEn ? property.featuresEn : property.features;
  const isForSale = status === "販売中" || status === "For Sale";
  const isNegotiation = status === "商談中" || status === "In Negotiation";

  return (
    <motion.article
      key={property.id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="bg-paper rounded-3xl overflow-hidden border border-gray-100 shadow-sm flex flex-col text-left cursor-pointer"
      onClick={() => onSelect?.(property)}
    >
      <div className="relative aspect-[4/3] bg-gray-100">
        {property.images.length > 0 ? (
          <img
            src={property.images[0].startsWith("data:") ? property.images[0] : `properties/${property.images[0]}`}
            alt={title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <Home size={48} />
          </div>
        )}
        <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold tracking-wide ${
          isForSale ? "bg-brand text-white" :
          isNegotiation ? "bg-amber-500 text-white" : "bg-gray-500 text-white"
        }`}>
          {status}
        </span>
      </div>
      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-serif text-xl font-medium mb-2">{title}</h3>
        <p className="font-serif text-2xl text-brand mb-4">{price}</p>
        <div className="space-y-2 text-sm text-gray-600 mb-4">
          <p className="flex items-center gap-2"><MapPin size={16} className="text-gray-400" /> {location}</p>
          <p className="flex items-center gap-2"><BedDouble size={16} className="text-gray-400" /> {property.layout}</p>
          <p className="flex items-center gap-2"><Ruler size={16} className="text-gray-400" /> {area}</p>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed mb-4">{description}</p>
        {features && features.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-auto">
            {features.map((feature) => (
              <span key={feature} className="px-3 py-1 bg-white border border-gray-200 rounded-full text-xs text-gray-600">
                {feature}
              </span>
            ))}
          </div>
        )}
        <p className="mt-4 text-sm text-brand font-medium flex items-center gap-1">
          {en ? "View details" : "詳細を見る"} <ChevronRight size={16} />
        </p>
      </div>
    </motion.article>
  );
}

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem("himemilano-lang");
      if (saved === "ja" || saved === "en") return saved;
      return window.navigator.language.toLowerCase().startsWith("en") ? "en" : "ja";
    } catch {
      return "ja";
    }
  });
  const [vipPassword, setVipPassword] = useState("");
  const [vipProperties, setVipProperties] = useState<Property[] | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [vipError, setVipError] = useState(false);
  const [vipBusy, setVipBusy] = useState(false);
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);
  const heroY = useTransform(scrollY, [0, 300], [0, 100]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("himemilano-lang", lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const ja = lang === "ja";
  const t = (jaText: string, enText: string) => (ja ? jaText : enText);

  const handleVipUnlock = async (e: FormEvent) => {
    e.preventDefault();
    if (vipBusy || !vipPassword) return;
    setVipBusy(true);
    setVipError(false);
    try {
      const list = await decryptVipProperties(vipEncrypted, vipPassword);
      setVipProperties(list);
    } catch {
      setVipError(true);
    } finally {
      setVipBusy(false);
    }
  };

  const navLinks = [
    { name: "About", href: "#about" },
    { name: "Gatto Felice", href: "#ec-business" },
    { name: "AI Consulting", href: "#ai-consulting" },
    { name: "Real Estate", href: "#real-estate" },
    { name: "Properties", href: "#properties" },
    { name: "Books", href: "#books" },
    { name: "Media", href: "#media" },
    { name: "Company", href: "#company" },
    { name: "Contact", href: "#contact" },
  ];

  const langToggle = (
    <div className="flex items-center rounded-full border border-gray-300 overflow-hidden text-xs font-semibold tracking-wide">
      <button
        type="button"
        onClick={() => setLang("ja")}
        className={`px-3 py-1.5 transition-colors ${ja ? "bg-ink text-white" : "bg-white/70 text-gray-500 hover:text-ink"}`}
        aria-label="日本語で表示"
      >
        JP
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`px-3 py-1.5 transition-colors ${!ja ? "bg-ink text-white" : "bg-white/70 text-gray-500 hover:text-ink"}`}
        aria-label="View in English"
      >
        EN
      </button>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled ? "bg-white/90 backdrop-blur-md shadow-sm py-3" : "bg-transparent py-5"
        }`}
      >
        <div className="container mx-auto px-6 md:px-12 flex justify-between items-center">
          <a href="#" className="flex items-center gap-3 md:gap-4 z-50 group">
            <img
              src={logoBase64}
              alt="HIMEMILANO Logo"
              className="w-12 h-12 md:w-16 md:h-16 rounded-full object-contain bg-white shadow-sm border border-gray-100 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-serif text-xl md:text-2xl font-semibold tracking-wider text-ink">
              HIMEMILANO
            </span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex gap-7 items-center">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium tracking-wide hover:text-brand transition-colors"
              >
                {link.name}
              </a>
            ))}
            {langToggle}
          </nav>

          {/* Mobile Controls */}
          <div className="flex items-center gap-3 lg:hidden z-50">
            {langToggle}
            <button
              className="text-ink"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-full left-0 w-full bg-white shadow-lg py-4 px-6 flex flex-col gap-4 lg:hidden"
          >
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg font-medium py-2 border-b border-gray-100"
              >
                {link.name}
              </a>
            ))}
          </motion.div>
        )}
      </header>

      {/* Hero Section with Space & Earth Animation */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-[#050505]">
        {/* Space Background (Stars) */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'radial-gradient(1px 1px at 20px 30px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 40px 70px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 50px 160px, #dddddd, rgba(0,0,0,0)), radial-gradient(1px 1px at 90px 40px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 130px 80px, #ffffff, rgba(0,0,0,0)), radial-gradient(1.5px 1.5px at 160px 120px, #dddddd, rgba(0,0,0,0))',
            backgroundSize: '200px 200px',
            opacity: 0.8
          }}
        ></div>

        {/* Realistic 3D Rotating Earth with Day/Night Cycle */}
        <div className="absolute inset-0 flex items-center justify-center z-0 opacity-90">
          <style>{`
            @keyframes spin-earth {
              from { background-position: 0% center; }
              to { background-position: -200% center; }
            }
            @keyframes spin-clouds {
              from { background-position: 0% center; }
              to { background-position: -200% center; }
            }
            @keyframes night-fade {
              0%, 20% { opacity: 0; } /* Day */
              40%, 60% { opacity: 1; } /* Night */
              80%, 100% { opacity: 0; } /* Day */
            }
            @keyframes day-shadow-fade {
              0%, 20% { opacity: 1; } /* Day */
              40%, 60% { opacity: 0; } /* Night */
              80%, 100% { opacity: 1; } /* Day */
            }
            @keyframes night-shadow-fade {
              0%, 20% { opacity: 0; } /* Day */
              40%, 60% { opacity: 1; } /* Night */
              80%, 100% { opacity: 0; } /* Day */
            }
            @keyframes atmosphere-fade {
              0%, 20% { opacity: 1; } /* Day */
              40%, 60% { opacity: 0.2; } /* Night */
              80%, 100% { opacity: 1; } /* Day */
            }
          `}</style>

          {/* Wrapper for Glow and Earth */}
          <div className="relative w-[400px] h-[400px] md:w-[700px] md:h-[700px] rounded-full">

            {/* Atmosphere Glows */}
            <div
              className="absolute inset-0 rounded-full shadow-[0_0_60px_rgba(100,180,255,0.4),0_0_120px_rgba(100,180,255,0.2)]"
              style={{ animation: "atmosphere-fade 240s ease-in-out infinite" }}
            />
            <div
              className="absolute inset-0 rounded-full shadow-[0_0_30px_rgba(50,100,200,0.2)]"
              style={{ animation: "night-shadow-fade 240s ease-in-out infinite" }}
            />

            {/* Earth Sphere (Clipped) */}
            <div className="absolute inset-0 rounded-full overflow-hidden">

              {/* 1. Day Surface Texture (Tilted & Spinning) */}
              <div className="absolute inset-0 w-full h-full" style={{ transform: 'rotate(23.5deg)' }}>
                <div
                  className="absolute inset-0 w-full h-full"
                  style={{
                    backgroundImage: "url('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg')",
                    backgroundSize: "200% 100%",
                    backgroundRepeat: "repeat-x",
                    animation: "spin-earth 240s linear infinite"
                  }}
                />
              </div>

              {/* 2. Fixed Shadows (Day and Night) */}
              <div
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{
                  background: "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.8) 80%, rgba(0,0,0,0.95) 100%)",
                  boxShadow: "inset -40px -20px 80px rgba(0,0,0,0.9)",
                  animation: "day-shadow-fade 240s ease-in-out infinite"
                }}
              />
              <div
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{
                  background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.8) 50%, rgba(0,0,0,0.98) 100%)",
                  boxShadow: "inset -60px -40px 100px rgba(0,0,0,0.98)",
                  animation: "night-shadow-fade 240s ease-in-out infinite"
                }}
              />

              {/* 3. Night Surface Texture (City Lights) - On top of shadows so lights pop! */}
              <div className="absolute inset-0 w-full h-full mix-blend-screen" style={{ transform: 'rotate(23.5deg)' }}>
                <div
                  className="absolute inset-0 w-full h-full"
                  style={{
                    backgroundImage: "url('https://unpkg.com/three-globe/example/img/earth-night.jpg')",
                    backgroundSize: "200% 100%",
                    backgroundRepeat: "repeat-x",
                    filter: "contrast(2) brightness(1.5)",
                    animation: "spin-earth 240s linear infinite, night-fade 240s ease-in-out infinite"
                  }}
                />
              </div>

              {/* 4. Clouds Layer */}
              <div className="absolute inset-0 w-full h-full mix-blend-screen opacity-40" style={{ transform: 'rotate(23.5deg)' }}>
                <div
                  className="absolute inset-0 w-full h-full"
                  style={{
                    backgroundImage: "url('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_clouds_1024.png')",
                    backgroundSize: "200% 100%",
                    backgroundRepeat: "repeat-x",
                    animation: "spin-clouds 180s linear infinite"
                  }}
                />
              </div>

            </div>
          </div>
        </div>

        <motion.div
          style={{ opacity: heroOpacity, y: heroY }}
          className="relative z-10 text-center px-6 max-w-4xl mx-auto flex flex-col items-center"
        >
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-sm md:text-base font-semibold tracking-[0.2em] text-blue-200 uppercase mb-4 block drop-shadow-md"
          >
            Global Trading & Real Estate Solutions
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="font-serif text-4xl md:text-6xl lg:text-7xl font-medium leading-tight mb-6 text-white drop-shadow-lg"
          >
            HIMEMILANO <br className="hidden md:block" />
            <span className="italic font-light text-gray-300">WORLD TRADING</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-gray-300 md:text-lg max-w-2xl mx-auto drop-shadow-md"
          >
            {t("洗練されたライフスタイルと確かな住環境を、世界へ、そしてあなたへ。", "A refined lifestyle and trusted living environments — from Japan to the world, and to you.")}
          </motion.p>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
        >
          <span className="text-[10px] uppercase tracking-widest text-gray-400">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="w-[1px] h-8 bg-gradient-to-b from-gray-400 to-transparent"
          />
        </motion.div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 md:py-32 bg-white">
        <div className="container mx-auto px-6 md:px-12">
          <div className="text-center mb-16 md:mb-24">
            <h2 className="font-serif text-3xl md:text-5xl mb-4">About Our Business</h2>
            <p className="text-gray-500 tracking-wide">{t("多角的なアプローチで、お客様の多様なニーズに応える事業展開", "A diversified approach to meeting the varied needs of our clients")}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className="bg-paper p-10 rounded-3xl"
            >
              <div className="w-14 h-14 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-6">
                <ShoppingBag size={28} />
              </div>
              <h3 className="font-serif text-2xl mb-4">{ja ? <>EC事業 <br/><span className="italic text-brand">GATTO FELICE</span></> : <>E-Commerce <br/><span className="italic text-brand">GATTO FELICE</span></>}</h3>
              <p className="text-gray-600 leading-relaxed">
                {t("インポートハイブランドから、日本発の精巧な製品まで。独自のネットワークと販売戦略でグローバルに展開するオンラインショップを運営しています。", "From imported luxury brands to finely crafted Japanese products, we operate online shops with our own network and sales strategy, reaching customers around the world.")}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: 0.1 }}
              className="bg-paper p-10 rounded-3xl"
            >
              <div className="w-14 h-14 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-6">
                <Sparkles size={28} />
              </div>
              <h3 className="font-serif text-2xl mb-4">{t("AIコンサルティング事業", "AI Consulting")}</h3>
              <p className="text-gray-600 leading-relaxed">
                {t("自社で実際に運用しているAI自動化の仕組みを活かし、中小企業・個人事業主のAI導入と業務の効率化を支援します。", "Drawing on the AI automation systems we actually run in our own businesses, we help small and medium-sized companies and sole proprietors adopt AI and streamline their work.")}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: 0.2 }}
              className="bg-paper p-10 rounded-3xl"
            >
              <div className="w-14 h-14 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-6">
                <Building size={28} />
              </div>
              <h3 className="font-serif text-2xl mb-4">{t("不動産・建築事業", "Real Estate & Construction")}</h3>
              <p className="text-gray-600 leading-relaxed">
                {t("確かな目利きとプロフェッショナルな知見で、不動産コンサルティングからリフォーム、インスペクションまで、住まいと資産の価値を最大化します。", "With a discerning eye and professional expertise — from real estate consulting to renovations and home inspections — we maximize the value of your home and assets.")}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* EC Business Section */}
      <section id="ec-business" className="py-24 md:py-32 bg-ink text-white">
        <div className="container mx-auto px-6 md:px-12">
          <div className="text-center mb-16 md:mb-24">
            <h2 className="font-serif text-3xl md:text-5xl mb-4">Gatto Felice Worldwide</h2>
            <p className="text-gray-400 tracking-wide">{t("世界中のお客様へ、至高のアイテムをお届けするグローバルECネットワーク", "A global e-commerce network delivering exceptional items to customers around the world")}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 max-w-6xl mx-auto">
            {[
              { name: "Buyma (Japan)", desc: t("インポートハイブランド 国内向け", "Imported luxury brands, for customers in Japan"), url: "https://www.buyma.com/buyer/11038858.html" },
              { name: "Shopee Malaysia", desc: t("マレーシア向け 日本製品販売", "Japanese products for customers in Malaysia"), url: "https://shopee.com.my/gatto_felice.my" },
              { name: "Shopee Thailand", desc: t("タイ向け 日本製品販売", "Japanese products for customers in Thailand"), url: "https://shopee.co.th/gatto_felice.th" },
              { name: "Shopee Philippines", desc: t("フィリピン向け 日本製品販売", "Japanese products for customers in the Philippines"), url: "https://shopee.ph/gatto_felice.ph" },
              { name: "Shopee Taiwan", desc: t("台湾向け 日本製品販売", "Japanese products for customers in Taiwan"), url: "https://shopee.tw/gatto_felice.tw" },
              { name: "Shopee Singapore", desc: t("シンガポール向け 日本製品販売", "Japanese products for customers in Singapore"), url: "https://shopee.sg/gatto_felice.sg" },
              { name: "Shopee Vietnam", desc: t("ベトナム向け 日本製品販売", "Japanese products for customers in Vietnam"), url: "https://shopee.vn/gatto_felice.vn" },
              { name: "Shopee Brazil", desc: t("ブラジル向け 日本製品販売", "Japanese products for customers in Brazil"), url: "https://shopee.com.br/gatto_felice.br" },
              { name: "BASE (m&m design)", desc: t("monomyデザインアクセサリー", "Accessories designed on monomy"), url: "https://gattofelice.base.shop", highlight: true },
            ].map((shop, i) => (
              <motion.a
                key={shop.name}
                href={shop.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className={`group block p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1 ${
                  shop.highlight
                    ? "border-brand bg-brand/10 hover:bg-brand/20"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-serif text-xl font-medium">{shop.name}</h4>
                  <ChevronRight size={20} className="text-gray-400 group-hover:text-white transition-colors" />
                </div>
                <p className="text-sm text-gray-400">{shop.desc}</p>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* AI Consulting Section */}
      <section id="ai-consulting" className="py-24 md:py-32 bg-white">
        <div className="container mx-auto px-6 md:px-12">
          <div className="max-w-3xl mx-auto">
            <div className="mb-16">
              <h2 className="font-serif text-3xl md:text-5xl mb-4">AI Consulting</h2>
              <p className="text-gray-500 tracking-wide">{t("AIを、現場の力に。実際に運用している仕組みをもとに支援します", "AI, put to work in the field — supported by systems we run ourselves")}</p>
            </div>

            <div className="space-y-12">
              {[
                { title: t("AI導入コンサルティング", "AI Adoption Consulting"), desc: t("中小企業・個人事業主の業務に合わせたAIツールの選定と導入を支援します。難しい理論ではなく、日々の仕事がどう変わるかを起点にご提案します。", "We help small and medium-sized businesses and sole proprietors choose and adopt AI tools that fit their work — starting not from theory, but from how your daily work will change.") },
                { title: t("業務自動化の仕組みづくり", "Business Automation Systems"), desc: t("EC運営の自動化、動画コンテンツの制作フロー、出版物の制作など、自社で実際に回している自動化の仕組みを土台に、繰り返し作業の仕組み化をお手伝いします。", "From e-commerce operations automation to video content production flows and publishing, we help you systematize repetitive work, based on the automation we run in our own businesses.") },
                { title: t("AIコンテンツ制作支援", "AI Content Production Support"), desc: t("YouTubeチャンネルの運営やKDP出版など、AIを活用したコンテンツ制作の実績をもとに、企画から公開までの進め方をサポートします。", "Drawing on our track record of running YouTube channels and KDP publishing with AI, we support content creation from planning through to publication.") },
              ].map((service, i) => (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-6 md:gap-10"
                >
                  <div className="flex flex-col items-center">
                    <span className="font-serif text-2xl md:text-3xl text-brand font-light italic">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="w-[1px] h-full bg-gray-200 mt-4"></div>
                  </div>
                  <div className="pb-12">
                    <h3 className="text-xl md:text-2xl font-medium mb-3">{service.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{service.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

{/* Real Estate Section */}
<section id="real-estate" className="py-24 md:py-32 bg-paper">
<div className="container mx-auto px-6 md:px-12">
<div className="max-w-3xl mx-auto">
<div className="mb-16">
<h2 className="font-serif text-3xl md:text-5xl mb-4">Real Estate & Construction</h2>
<p className="text-gray-500 tracking-wide">{t("住まいの価値を高め、安心と快適を創造する", "Raising the value of homes — creating comfort and peace of mind")}</p>
</div>

<div className="space-y-12">
{[
{ title: t("不動産コンサルティング", "Real Estate Consulting"), desc: t("資産価値の最大化と最適な運用をご提案。お客様一人ひとりの状況に合わせた、戦略的な不動産アプローチを提供します。", "Proposals to maximize asset value and optimize management, with a strategic real estate approach tailored to each client's situation.")},
{ title: t("リフォーム", "Renovation"), desc: t("ライフスタイルの変化に合わせた、美しく機能的な空間へのリノベーション。細部にまでこだわった上質な仕上がりをお約束します。", "Renovations that reshape spaces to be beautiful and functional as lifestyles change, finished with care down to the last detail.")},
{ title: t("外構工事", "Exterior Construction"), desc: t("建物の顔となるエクステリアを、デザイン性と機能性を兼ね備えた空間へと昇華。周囲の環境と調和する美しい外構を設計・施工します。", "We design and build exteriors — the face of a building — that combine design and function and harmonize with their surroundings.")},
{ title: t("ホームインスペクション", "Home Inspection"), desc: t("プロフェッショナルな視点での住宅診断。隠れた瑕疵や劣化状況を的確に把握し、安心・安全な不動産取引と住環境維持をサポートします。", "Professional home diagnostics that accurately identify hidden defects and deterioration, supporting safe property transactions and long-term peace of mind.")},
].map((service, i) => (
<motion.div
key={service.title}
initial={{ opacity: 0, x: -20}}
whileInView={{ opacity: 1, x: 0}}
viewport={{ once: true}}
transition={{ delay: i * 0.1}}
className="flex gap-6 md:gap-10"
>
<div className="flex flex-col items-center">
<span className="font-serif text-2xl md:text-3xl text-brand font-light italic">
{String(i + 1).padStart(2, '0')}
</span>
<div className="w-[1px] h-full bg-gray-200 mt-4"></div>
</div>
<div className="pb-12">
<h3 className="text-xl md:text-2xl font-medium mb-3">{service.title}</h3>
<p className="text-gray-600 leading-relaxed">{service.desc}</p>
</div>
</motion.div>
))}
</div>
</div>
</div>
</section>

{/* Properties Section */}
<section id="properties" className="py-24 md:py-32 bg-white">
<div className="container mx-auto px-6 md:px-12">
<div className="text-center mb-16">
<h2 className="font-serif text-3xl md:text-5xl mb-4">Properties</h2>
<p className="text-gray-500 tracking-wide">{t("取り扱い物件", "Properties we handle")}</p>
</div>

{properties.length === 0? (
<motion.div
initial={{ opacity: 0, y: 30}}
whileInView={{ opacity: 1, y: 0}}
viewport={{ once: true}}
className="max-w-3xl mx-auto text-center border border-dashed border-gray-300 rounded-3xl p-10 md:p-14 mb-16"
>
<div className="w-14 h-14 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-6 mx-auto">
<Home size={28} />
</div>
<p className="text-gray-600 leading-relaxed mb-6">
{ja? <>現在、公開中の物件はありません。<br className="hidden md:block" />非公開の取り扱い物件もございますので、お探しの条件があればお気軽にお問い合わせください。</>
: "No properties are currently listed publicly. We also handle off-market properties, so please feel free to contact us with your requirements."}
</p>
<a href="#contact" className="inline-flex items-center gap-2 text-brand font-medium hover:underline">
{t("物件について問い合わせる", "Ask about properties")} <ChevronRight size={18} />
</a>
</motion.div>
): (
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto mb-16">
{properties.map((property, i) => renderPropertyCard(property, lang, i, setSelectedProperty))}
</div>
)}

{/* VIP Properties (password protected) */}
<motion.div
initial={{ opacity: 0, y: 30}}
whileInView={{ opacity: 1, y: 0}}
viewport={{ once: true}}
className="max-w-3xl mx-auto bg-ink text-white rounded-3xl p-8 md:p-12"
>
<div className="flex items-center gap-4 mb-4">
<div className="w-12 h-12 bg-white/10 text-white rounded-full flex items-center justify-center">
<Lock size={24} />
</div>
<h3 className="font-serif text-2xl">{t("VIP案件", "VIP Listings")}</h3>
</div>
<p className="text-gray-300 leading-relaxed mb-8">
{t("高額物件はVIP案件として、パスワードをお持ちのお客様のみご覧いただけます。パスワードは担当よりお伝えします。", "High-value properties are offered as VIP listings, viewable only with a password provided by our team.")}
</p>

{vipProperties === null? (
<form onSubmit={handleVipUnlock} className="flex flex-col sm:flex-row gap-3">
<input
type="password"
value={vipPassword}
onChange={(e) => { setVipPassword(e.target.value); setVipError(false);}}
placeholder={t("パスワードを入力", "Enter password")}
className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all"
/>
<button
type="submit"
disabled={vipBusy}
className="px-6 py-3 bg-brand text-white rounded-xl font-medium tracking-wide hover:opacity-90 transition-opacity disabled:opacity-50"
>
{vipBusy? "...": t("表示する", "View")}
</button>
{vipError && (
<p className="text-sm text-red-300 sm:self-center">{t("パスワードが違います。", "Incorrect password.")}</p>
)}
</form>
): vipProperties.length === 0? (
<p className="text-gray-300">{t("現在、VIP案件の公開はありません。", "No VIP listings are currently available.")}</p>
): (
<div className="grid grid-cols-1 gap-6">
{vipProperties.map((property, i) => renderPropertyCard(property, lang, i, setSelectedProperty))}
</div>
)}
</motion.div>
</div>
</section>

{/* Property Detail Modal */}
{selectedProperty && (() => {
  const p = selectedProperty;
  const title = !ja && p.titleEn ? p.titleEn : p.title;
  const price = !ja && p.priceEn ? p.priceEn : p.price;
  const location = !ja && p.locationEn ? p.locationEn : p.location;
  const area = !ja && p.areaEn ? p.areaEn : p.area;
  const status = !ja && p.statusEn ? p.statusEn : p.status;
  const description = !ja && p.descriptionEn ? p.descriptionEn : p.description;
  const features = !ja && p.featuresEn ? p.featuresEn : p.features;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/60" onClick={() => setSelectedProperty(null)} />
      <div className="relative bg-white w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-xl">
        <button
          onClick={() => setSelectedProperty(null)}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
          aria-label={t("閉じる", "Close")}
        >
          <X size={20} />
        </button>
        {p.images.length > 0 ? (
          <img
            src={p.images[0].startsWith("data:") ? p.images[0] : `properties/${p.images[0]}`}
            alt={title}
            className="w-full aspect-[16/9] object-cover"
          />
        ) : (
          <div className="w-full aspect-[16/9] bg-gray-100 flex items-center justify-center text-gray-300">
            <Home size={56} />
          </div>
        )}
        <div className="p-6 md:p-10">
          {p.images.length > 1 && (
            <div className="grid grid-cols-3 gap-2 mb-6">
              {p.images.slice(1).map((src, i) => (
                <img
                  key={i}
                  src={src.startsWith("data:") ? src : `properties/${src}`}
                  alt={title}
                  className="w-full aspect-[4/3] object-cover rounded-xl"
                />
              ))}
            </div>
          )}
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-wide mb-4 ${
            status === "販売中" || status === "For Sale" ? "bg-brand text-white" :
            status === "商談中" || status === "In Negotiation" ? "bg-amber-500 text-white" : "bg-gray-500 text-white"
          }`}>
            {status}
          </span>
          <h3 className="font-serif text-2xl md:text-3xl font-medium mb-2">{title}</h3>
          <p className="font-serif text-3xl text-brand mb-6">{price}</p>
          <div className="space-y-2 text-sm text-gray-600 mb-6">
            <p className="flex items-center gap-2"><MapPin size={16} className="text-gray-400" /> {location}</p>
            <p className="flex items-center gap-2"><BedDouble size={16} className="text-gray-400" /> {p.layout}</p>
            <p className="flex items-center gap-2"><Ruler size={16} className="text-gray-400" /> {area}</p>
          </div>
          <p className="text-gray-600 leading-relaxed mb-6">{description}</p>
          {features && features.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {features.map((feature) => (
                <span key={feature} className="px-3 py-1 bg-paper border border-gray-200 rounded-full text-xs text-gray-600">
                  {feature}
                </span>
              ))}
            </div>
          )}
          {p.details && p.details.length > 0 && (
            <div className="border border-gray-200 rounded-2xl overflow-hidden mb-8">
              {p.details.map((d, i) => (
                <div key={i} className={`grid grid-cols-[110px_1fr] md:grid-cols-[180px_1fr] text-sm ${i % 2 === 0 ? "bg-paper" : "bg-white"}`}>
                  <div className="px-4 py-3 font-medium text-gray-500 border-r border-gray-200">{!ja && d.labelEn ? d.labelEn : d.label}</div>
                  <div className="px-4 py-3 text-gray-700">{!ja && d.valueEn ? d.valueEn : d.value}</div>
                </div>
              ))}
            </div>
          )}
          <a
            href="#contact"
            onClick={() => setSelectedProperty(null)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-white rounded-xl font-medium tracking-wide hover:bg-brand transition-colors duration-300"
          >
            {t("この物件について問い合わせる", "Enquire about this property")} <ChevronRight size={18} />
          </a>
        </div>
      </div>
    </div>
  );
})()}

{/* Books Section */}
<section id="books" className="py-24 md:py-32 bg-paper">
<div className="container mx-auto px-6 md:px-12">
<div className="text-center mb-16">
<h2 className="font-serif text-3xl md:text-5xl mb-4">Books &amp; Media</h2>
<p className="text-gray-500 tracking-wide">{t("出版物とメディア", "Our publications and media")}</p>
</div>

<motion.div
initial={{ opacity: 0, y: 30}}
whileInView={{ opacity: 1, y: 0}}
viewport={{ once: true}}
className="max-w-3xl mx-auto bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100"
>
<div className="w-14 h-14 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-6">
<BookOpen size={28} />
</div>
<h3 className="font-serif text-2xl mb-2">Tranquil Flora</h3>
<p className="text-sm text-gray-500 mb-4 tracking-wide">{t("日本の植物と侘び寂びをテーマにした、大人のための塗り絵本（Amazon KDP）", "A coloring book for adults themed on Japanese plants and wabi-sabi (Amazon KDP)")}</p>
<p className="text-gray-600 leading-relaxed mb-8">
{t("四季の花々を、静かな線画で描いた塗り絵本です。紹介ページでは、塗り絵の完成見本や日本の伝統色をご覧いただけます。", "A coloring book of the flowers of the four seasons, drawn in quiet line art. On the introduction page, you can view completed samples and traditional Japanese colors.")}
</p>
<a
href="https://inspiring-longma-06ff72.netlify.app/"
target="_blank"
rel="noopener noreferrer"
className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-white rounded-xl font-medium tracking-wide hover:bg-brand transition-colors duration-300"
>
{t("Tranquil Flora 紹介ページを見る", "Visit the Tranquil Flora page")} <ExternalLink size={18} />
</a>
<a
href="https://www.amazon.com/dp/B0HT7ZXPNL"
target="_blank"
rel="noopener noreferrer"
className="inline-flex items-center gap-2 px-6 py-3 ml-0 mt-3 sm:mt-0 sm:ml-3 bg-brand text-white rounded-xl font-medium tracking-wide hover:bg-ink transition-colors duration-300"
>
{t("Amazonで購入する", "Buy on Amazon")} <ExternalLink size={18} />
</a>
</motion.div>

<motion.div
initial={{ opacity: 0, y: 30}}
whileInView={{ opacity: 1, y: 0}}
viewport={{ once: true}}
className="max-w-3xl mx-auto bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100 mt-8"
>
<div className="w-14 h-14 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-6">
<BookOpen size={28} />
</div>
<h3 className="font-serif text-2xl mb-2">The Alpha&apos;s Regret</h3>
<p className="text-sm text-gray-500 mb-4 tracking-wide">{t("Silver Creek Shifters 第1巻・A Rejected Mate Romance（Amazon KDP・ペーパーバック、全212ページ）", "Silver Creek Shifters, Book 1 · A Rejected Mate Romance (Amazon KDP paperback, 212 pages)")}</p>
<p className="text-gray-600 leading-relaxed mb-4">
{t("運命の番であるアルファのニコラスに公の場で拒絶され、群れを追われたエレナ。禁断の森へ逃れた彼女の中で、眠っていた古の血が目覚め始める——裏切りと贖罪、真実の探求を描くパラノーマル・ロマンスです。", "Rejected in public by her fated mate, Alpha Nicholas, Elena is cast out of her pack. Fleeing into the forbidden woods, she awakens a dormant ancient bloodline — a paranormal romance of betrayal, redemption, and the search for truth.")}
</p>
<p className="text-sm text-gray-500 mb-8">{t("著者：Hiroyoshi Matsui ／ 価格：$15.99 ／ 続編も執筆中です。", "By Hiroyoshi Matsui / $15.99 / A sequel is also in the works.")}</p>
<a
href="https://www.amazon.com/dp/B0HT8PJT5J"
target="_blank"
rel="noopener noreferrer"
className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-white rounded-xl font-medium tracking-wide hover:bg-brand transition-colors duration-300"
>
{t("Amazonで見る", "View on Amazon")} <ExternalLink size={18} />
</a>
</motion.div>
</div>
</section>

{/* Media Section */}
<section id="media" className="py-24 md:py-32 bg-white">
<div className="container mx-auto px-6 md:px-12">
<div className="text-center mb-16">
<h2 className="font-serif text-3xl md:text-5xl mb-4">Media</h2>
<p className="text-gray-500 tracking-wide">{t("YouTubeチャンネル", "Our YouTube channels")}</p>
</div>

<div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
<motion.div
initial={{ opacity: 0, y: 30}}
whileInView={{ opacity: 1, y: 0}}
viewport={{ once: true}}
className="bg-paper rounded-3xl p-8 md:p-10 shadow-sm border border-gray-100"
>
<div className="w-14 h-14 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-6">
<Youtube size={28} />
</div>
<h3 className="font-serif text-2xl mb-2">Japan Kids Compass</h3>
<p className="text-sm text-gray-500 mb-4 tracking-wide">{t("英語チャンネル／日本の子育てと教育", "English channel / Japanese parenting & education")}</p>
<p className="text-gray-600 leading-relaxed mb-8">
{t("「日本人はどう育つのか」を、子育て・考え方・おもてなし・マナー・治安の面から、英語で世界の子育て世代へ届けるチャンネルです。", "How do Japanese children grow up? Parenting, mindset, hospitality, manners and safety in Japan, explained in English for parents around the world.")}
</p>
<a
href="https://youtube.com/@jkc_japan_kids_compass"
target="_blank"
rel="noopener noreferrer"
className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-white rounded-xl font-medium tracking-wide hover:bg-brand transition-colors duration-300"
>
{t("YouTubeで見る", "Watch on YouTube")} <ExternalLink size={18} />
</a>
<a
href="https://www.instagram.com/japankidscompass"
target="_blank"
rel="noopener noreferrer"
className="inline-flex items-center gap-2 px-6 py-3 ml-3 border border-gray-300 text-ink rounded-xl font-medium tracking-wide hover:bg-brand hover:text-white hover:border-brand transition-colors duration-300"
>
<Instagram size={18} /> Instagram
</a>
</motion.div>

<motion.div
initial={{ opacity: 0, y: 30}}
whileInView={{ opacity: 1, y: 0}}
viewport={{ once: true}}
className="bg-paper rounded-3xl p-8 md:p-10 shadow-sm border border-gray-100"
>
<div className="w-14 h-14 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-6">
<Youtube size={28} />
</div>
<h3 className="font-serif text-2xl mb-2">Japanese Cooking Wisdom</h3>
<p className="text-sm text-gray-500 mb-4 tracking-wide">{t("英語チャンネル／日本の家庭料理", "English channel / Japanese home cooking")}</p>
<p className="text-gray-600 leading-relaxed mb-8">
{t("海外のスーパーで買える日本食材で、「日本に来なくても日本で食べるレベル」の家庭料理を教えるチャンネルです。冷凍技術とスパイスの科学も織り交ぜてお届けします。", "Real Japanese home cooking made with ingredients from your local supermarket abroad — with the science of freezing techniques and spices woven in.")}
</p>
<a
href="https://youtube.com/@japanesecookingwisdom"
target="_blank"
rel="noopener noreferrer"
className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-white rounded-xl font-medium tracking-wide hover:bg-brand transition-colors duration-300"
>
{t("YouTubeで見る", "Watch on YouTube")} <ExternalLink size={18} />
</a>
<a
href="https://www.instagram.com/japanesecookingwisdom"
target="_blank"
rel="noopener noreferrer"
className="inline-flex items-center gap-2 px-6 py-3 ml-3 border border-gray-300 text-ink rounded-xl font-medium tracking-wide hover:bg-brand hover:text-white hover:border-brand transition-colors duration-300"
>
<Instagram size={18} /> Instagram
</a>
</motion.div>
</div>
</div>
</section>

{/* Company Section */}
<section id="company" className="py-24 md:py-32 bg-white">
<div className="container mx-auto px-6 md:px-12">
<div className="text-center mb-16">
<h2 className="font-serif text-3xl md:text-5xl mb-4">Company Profile</h2>
<p className="text-gray-500 tracking-wide">{t("会社概要", "Company profile")}</p>
</div>

<motion.div
initial={{ opacity: 0, y: 30}}
whileInView={{ opacity: 1, y: 0}}
viewport={{ once: true}}
className="max-w-3xl mx-auto bg-paper rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100"
>
<div className="space-y-6">
<div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-6 border-b border-gray-200 pb-6">
<div className="text-gray-500 font-medium">{t("会社名", "Company Name")}</div>
<div className="md:col-span-2 font-medium">HIMEMILANO WORLD TRADING {ja && <><br className="hidden md:block"/><span className="text-sm text-gray-500 font-normal">(ヒメミラノ ワールド トレーディング)</span></>}</div>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-6 border-b border-gray-200 pb-6">
<div className="text-gray-500 font-medium">{t("代表者", "Representative")}</div>
<div className="md:col-span-2">{t("松井 浩愛 (Matsui Hiroyoshi)", "Hiroyoshi Matsui")}</div>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-6 border-b border-gray-200 pb-6">
<div className="text-gray-500 font-medium">{t("事業内容", "Business")}</div>
<div className="md:col-span-2 leading-loose">
{ja? <>EC店舗「GATTO FELICE」の運営<br/>AIコンサルティング・業務自動化支援<br/>不動産コンサルティング<br/>リフォーム・外構工事<br/>ホームインスペクション<br/>出版事業</>
: <>Operation of the GATTO FELICE online shops<br/>AI consulting &amp; business automation support<br/>Real estate consulting<br/>Renovation &amp; exterior construction<br/>Home inspection<br/>Publishing</>}
</div>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-6 border-b border-gray-200 pb-6">
<div className="text-gray-500 font-medium flex items-center gap-2"><MapPin size={18}/> {t("所在地", "Address")}</div>
<div className="md:col-span-2">{ja? <>〒611-0002<br/>京都府宇治市木幡御蔵山39-923</>: "39-923 Kohata Okurayama, Uji, Kyoto 611-0002, Japan"}</div>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-6">
<div className="text-gray-500 font-medium flex items-center gap-2"><Phone size={18}/> {t("連絡先", "Contact")}</div>
<div className="md:col-span-2">
<a href="tel:080-1458-7000" className="text-brand hover:underline">080-1458-7000</a>
</div>
</div>
</div>
</motion.div>
</div>
</section>

{/* Contact Section */}
<section id="contact" className="py-24 md:py-32 bg-paper">
<div className="container mx-auto px-6 md:px-12">
<div className="text-center mb-16">
<h2 className="font-serif text-3xl md:text-5xl mb-4">Contact Us</h2>
<p className="text-gray-500 tracking-wide">{t("お問い合わせ", "Get in touch")}</p>
</div>

<motion.div
initial={{ opacity: 0, y: 30}}
whileInView={{ opacity: 1, y: 0}}
viewport={{ once: true}}
className="max-w-2xl mx-auto bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100"
>
<p className="text-center text-gray-600 mb-8 leading-relaxed">
{ja? <>商品に関するご質問、不動産・建築に関するご相談、AI活用のご相談など、<br className="hidden md:block" />お気軽にお問い合わせください。</>
: "Questions about our products, real estate and construction, or AI adoption — please feel free to contact us."}
</p>

<form
onSubmit={(e) => {
e.preventDefault();
const formData = new FormData(e.currentTarget);
const name = formData.get('name');
const email = formData.get('email');
const message = formData.get('message');

const subject = encodeURIComponent(`${name}様より`);
const body = encodeURIComponent(`お名前: ${name}\nメールアドレス: ${email}\n\n\n${message}`);

window.location.href = `mailto:lit-japan@muse.ai?subject=${subject}&body=${body}`;
}}
className="space-y-6"
>
<div>
<label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">{t("お名前", "Name")}</label>
<input
type="text"
id="name"
name="name"
required
className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all bg-gray-50 focus:bg-white"
placeholder={t("山田 太郎", "Your name")}
/>
</div>

<div>
<label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">{t("メールアドレス", "Email")}</label>
<input
type="email"
id="email"
name="email"
required
className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all bg-gray-50 focus:bg-white"
placeholder="your@email.com"
/>
</div>

<div>
<label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">{t("お問い合わせ内容", "Message")}</label>
<textarea
id="message"
name="message"
required
rows={5}
className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all bg-gray-50 focus:bg-white resize-none"
placeholder={t("ご質問やご相談内容をご記入ください。", "Please write your question or request.")}
></textarea>
</div>

<button
type="submit"
className="w-full py-4 bg-ink text-white rounded-xl font-medium tracking-wide hover:bg-brand transition-colors duration-300 flex items-center justify-center gap-2"
>
{t("メールソフトを起動して送信する", "Send via your email app")}
</button>
</form>
</motion.div>
</div>
</section>

{/* Footer */}
<footer className="bg-ink text-white py-12 border-t border-white/10">
<div className="container mx-auto px-6 md:px-12">
<div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
<div className="text-center md:text-left">
<h2 className="font-serif text-2xl mb-2">HIMEMILANO WORLD TRADING</h2>
<p className="text-sm text-gray-400">Global Trading & Real Estate Solutions</p>
</div>
<div className="flex flex-wrap justify-center gap-6 text-sm text-gray-300">
{navLinks.map((link) => (
<a key={link.name} href={link.href} className="hover:text-brand transition-colors">
{link.name}
</a>
))}
</div>
</div>
<div className="text-center text-sm text-gray-500 pt-8 border-t border-white/10">
&copy; {new Date().getFullYear()} HIMEMILANO WORLD TRADING. All Rights Reserved.
</div>
</div>
</footer>
</div>
);
}
