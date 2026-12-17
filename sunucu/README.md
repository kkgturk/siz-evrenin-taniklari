# Okur sunucusu (Cloudflare Worker)

Okur kervanı (/kervan/), mektuplar, altı çizili sayfa fotoğrafları ve "Senin tanığın kim?" için arka uç.
Cloudflare ücretsiz katmanı: Worker + D1 + Workers AI.

Kurulum (bir kez):

    npx wrangler d1 create evrenin-taniklari-okur      # çıkan database_id'yi wrangler.toml'a yaz
    npx wrangler d1 execute evrenin-taniklari-okur --remote --file schema.sql
    npx wrangler secret put YONETIM_ANAHTARI           # onay paneli anahtarı (uzun, rastgele)
    npx wrangler secret put TUZ                        # rastgele
    npx wrangler deploy

Onay paneli: https://evrenintaniklari.com/yonetim/okur.html
Yerel deneme: sayfaya `?api=http://localhost:8787` eklenir.
