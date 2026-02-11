import { generateSEOMetadata, generateProductSchema } from "@/lib/seo";
import { FAQSection } from "../faq-section";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale });

  return generateSEOMetadata({
    title: t('seo.pricing.title'),
    description: t('seo.pricing.description'),
    keywords: t('seo.pricing.keywords'),
    locale,
    path: '/pricing',
    image: '/api/og?title=' + encodeURIComponent(t('seo.pricing.title')) + '&description=' + encodeURIComponent(t('seo.pricing.description')),
  });
}

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isZh = locale.toLowerCase().startsWith("zh");
  const content = {
    title: isZh ? "ChinaGlow 价格方案" : "ChinaGlow Pricing",
    subtitle: isZh
      ? "按你的创作节奏选择方案，Seedream 的核心能力全部解锁。"
      : "Pick the pace that fits your workflow. Unlock Seedream’s full power.",
    plans: [
      {
        name: isZh ? "免费版" : "Free",
        price: isZh ? "¥0" : "$0",
        period: isZh ? "永久免费" : "Forever free",
        description: isZh ? "适合体验与轻量使用" : "Perfect for getting started",
        cta: isZh ? "立即开始" : "Get Started",
        features: [
          isZh ? "每日 20 次标准生成" : "20 standard generations per day",
          isZh ? "基础分辨率与通用风格" : "Basic resolution & core styles",
          isZh ? "普通队列（低峰更快）" : "Standard queue (faster off-peak)",
          isZh ? "带水印下载" : "Watermarked downloads",
          isZh ? "社区支持" : "Community support",
        ],
        featured: false,
      },
      {
        name: isZh ? "包月版" : "Monthly",
        price: isZh ? "¥69" : "$9.9",
        period: isZh ? "/月" : "/month",
        description: isZh ? "高频创作者首选" : "Best for active creators",
        cta: isZh ? "升级包月" : "Upgrade Monthly",
        features: [
          isZh ? "每月 6,000 Credits" : "6,000 credits per month",
          isZh ? "高速队列 + 3 并发" : "Fast queue + 3 concurrent jobs",
          isZh ? "高清输出（最高 1080P）" : "HD output up to 1080p",
          isZh ? "无水印下载" : "No watermark",
          isZh ? "可商用授权" : "Commercial-use license",
          isZh ? "优先客服支持" : "Priority support",
        ],
        featured: false,
      },
      {
        name: isZh ? "永久版" : "Lifetime",
        price: isZh ? "¥699" : "$199",
        period: isZh ? "一次付费" : "one-time",
        description: isZh ? "长期创作最划算" : "Best value for long-term use",
        cta: isZh ? "升级永久" : "Upgrade Lifetime",
        features: [
          isZh ? "每月 20,000 Credits（终身续）" : "20,000 credits/month (lifetime)",
          isZh ? "最高优先级队列" : "Highest priority queue",
          isZh ? "超清输出（最高 4K）" : "Ultra HD output up to 4K",
          isZh ? "高级精修与批量生成" : "Advanced refine + batch generation",
          isZh ? "隐私优先与更少审核干预" : "Privacy-first with minimal moderation",
          isZh ? "专属客服通道" : "Dedicated support",
        ],
        featured: true,
        badge: isZh ? "最超值" : "Best Value",
      },
    ],
    faqTitle: isZh ? "常见问题" : "Frequently Asked Questions",
    faqs: isZh
      ? [
          {
            question: "什么是 ChinaGlow？",
            answer:
              "ChinaGlow 是一站式 AI 图像创作平台，支持文生图、图生图与风格化生成，帮助你快速产出高质量视觉作品。",
          },
          {
            question: "ChinaGlow 适合新手吗？",
            answer:
              "适合。界面清晰、流程简单，上传图片或输入描述即可生成结果，新手也能快速上手。",
          },
          {
            question: "如何开始使用 ChinaGlow？",
            answer:
              "进入主页选择“文生图”或“图生图”，输入提示词或上传参考图，点击生成即可。",
          },
          {
            question: "使用 ChinaGlow 需要设计或技术技能吗？",
            answer:
              "不需要。只要描述你想要的效果，系统会自动完成生成与优化。",
          },
        ]
      : [
          {
            question: "What is ChinaGlow?",
            answer:
              "ChinaGlow is an all-in-one AI image creation platform for text-to-image and image-to-image generation, designed for fast, high-quality results.",
          },
          {
            question: "Is ChinaGlow suitable for beginners?",
            answer:
              "Yes. The workflow is simple—enter a prompt or upload a reference and generate in seconds.",
          },
          {
            question: "How can I get started with ChinaGlow?",
            answer:
              "Go to the homepage, choose Text to Image or Image to Image, add your prompt or image, and click Generate.",
          },
          {
            question: "Do I need design or technical skills to use ChinaGlow?",
            answer:
              "No. ChinaGlow is built for anyone. Just describe what you want and the system handles the rest.",
          },
        ],
  };

  return (
    <div className="relative overflow-hidden">
      <section className="relative">
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_15%_10%,rgba(255,214,170,0.35)_0%,rgba(255,214,170,0)_55%),radial-gradient(120%_90%_at_90%_10%,rgba(255,170,170,0.25)_0%,rgba(255,170,170,0)_60%),linear-gradient(180deg,rgba(255,248,239,0.95)_0%,rgba(255,255,255,1)_55%,rgba(255,248,239,0.9)_100%)]" />
        <div className="relative z-10 container mx-auto px-4 py-16">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-sm uppercase tracking-[0.35em] text-muted-foreground">
              {isZh ? "CHINAGLOW · PRICING" : "CHINAGLOW · PRICING"}
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mt-3">
              {content.title}
            </h1>
            <p className="text-lg text-muted-foreground mt-4">{content.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {content.plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-3xl border p-8 backdrop-blur-sm ${
                  plan.featured
                    ? "border-primary/40 bg-card/95 shadow-xl shadow-primary/10"
                    : "border-border bg-card/80 shadow-sm"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 right-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-md">
                    {plan.badge}
                  </span>
                )}
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-foreground">{plan.name}</h3>
                  <span className="text-xs text-muted-foreground">{plan.description}</span>
                </div>
                <div className="mt-6 flex items-end gap-2">
                  <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-sm text-muted-foreground mb-1">{plan.period}</span>
                </div>

                <button
                  className={`mt-6 w-full rounded-full px-4 py-3 text-sm font-semibold transition ${
                    plan.featured
                      ? "bg-primary text-primary-foreground shadow-lg hover:opacity-90"
                      : "border border-border bg-background hover:border-primary/60"
                  }`}
                  type="button"
                >
                  {plan.cta}
                </button>

                <div className="mt-8 space-y-3 text-sm text-muted-foreground">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-3">
                      <span className="mt-1 h-2 w-2 rounded-full bg-primary/80" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center text-xs text-muted-foreground">
            {isZh
              ? "所有方案均可在首页直接开始体验，升级后自动解锁更高等级权益。"
              : "All plans work right away on the homepage. Upgrades unlock higher-tier benefits instantly."}
          </div>
        </div>
      </section>

      <div className="relative z-10">
        <FAQSection title={content.faqTitle} faqs={content.faqs} />
      </div>
    </div>
  );
}
