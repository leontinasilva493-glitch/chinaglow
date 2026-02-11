import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const intlMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  // 跳过验证文件，直接返回
  const pathname = request.nextUrl.pathname;
  if (pathname.startsWith('/baidu_verify') || pathname.startsWith('/yandex_')) {
    return NextResponse.next();
  }

  const localeCookie = request.cookies.get("NEXT_LOCALE")?.value || "";
  const resolvedLocale = localeCookie.startsWith("zh") ? "zh" : "en";

  if (pathname === "/pricing" || pathname === "/pricing/") {
    const url = request.nextUrl.clone();
    url.pathname = `/${resolvedLocale}/pricing`;
    return NextResponse.rewrite(url);
  }

  // 检测并拒绝异常URL
  const invalidPatterns = [
    /\/\$$/,           // 以$结尾
    /\/&$/,            // 以&结尾
    /\/月$/,           // 以"月"结尾
    /\/month$/,        // 以"month"结尾
    /\/year$/,         // 以"year"结尾
    /\/cdn-cgi\//,     // Cloudflare内部路径
  ];

  for (const pattern of invalidPatterns) {
    if (pattern.test(pathname)) {
      // 返回410 Gone状态码，告诉搜索引擎这些页面永久不存在
      return new NextResponse(null, {
        status: 410,
        statusText: 'Gone',
        headers: {
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }
  }

  const response = intlMiddleware(request);

  // 娣诲姞鎬ц兘浼樺寲鐩稿叧鐨勫ご閮?
  const headers = response.headers;

  // DNS 棰勮繛鎺ヤ紭鍖?
  headers.set(
    "Link",
    [
      "<https://www.googletagmanager.com>; rel=preconnect",
      "<https://hm.baidu.com>; rel=preconnect",
      "<https://accounts.google.com>; rel=preconnect",
    ].join(", ")
  );

  // 娣诲姞瀹夊叏澶撮儴
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // 杩斿洖淇敼鍚庣殑鍝嶅簪
  return response;
}

export const config = {
  matcher: [
    "/",
    "/(en|en-US|zh|zh-CN|zh-TW|zh-HK|zh-MO|ja|ko|ru|fr|de|ar|es|it)/:path*",
    "/((?!privacy-policy|terms-of-service|api|_next|_vercel|baidu_verify|yandex_|.*\\..*).*)",
  ],
};
